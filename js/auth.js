(function(){
var C=window.APF_CONFIG||{},ok=!!(C.supabaseUrl&&C.supabaseAnonKey&&!/GANTI/.test(C.supabaseUrl));
var ref='';if(ok){try{ref=new URL(C.supabaseUrl,location.href).hostname.split('.')[0]}catch(e){}} /* sama seperti cara supabase-js menamai kunci sesi (juga di localhost) */
var isLogin=!!document.getElementById('login-page');

/* ---------- batasi pendaftaran ke domain email tertentu (config.js: allowedEmailDomains) ---------- */
var AD=(C.allowedEmailDomains||[]).map(function(d){return String(d).toLowerCase()});
var DOMAIN_MSG='Pendaftaran hanya bisa memakai email dari penyedia umum (Gmail, Yahoo, Proton, Outlook, iCloud). Email sementara tidak diterima.';
function domainOk(e){if(!AD.length)return true;return AD.indexOf(String(e).split('@').pop().toLowerCase())>-1}
function who(u){var m=u.user_metadata||{};return m.display_name||m.full_name||m.name||m.user_name||String(u.email||'Akun').split('@')[0]}
function avatarOf(u){var m=u.user_metadata||{},a=m.avatar_custom||m.avatar_url||m.picture||'';return /^https:\/\//.test(a)?a:''}

/* ---------- tombol Masuk / nama akun di header (semua halaman) ---------- */
function session(){try{var s=JSON.parse(localStorage.getItem('sb-'+ref+'-auth-token'));return s&&s.user&&s.refresh_token?s:null}catch(e){return null}}
var tl=document.querySelector('.tools');
if(ok&&tl&&!isLogin){
 var st=document.createElement('style');
 st.textContent='.acct{display:inline-flex;align-items:center;max-width:140px;padding:7px 16px;margin-left:6px;border-radius:20px;font-size:14px;font-weight:600;white-space:nowrap;background:var(--head);color:var(--bg)}.acct:hover{opacity:.85}.acct-t{overflow:hidden;text-overflow:ellipsis}.acct svg,.acct-a{display:none}'+
  '@media(max-width:760px){.acct{max-width:none;margin:0;padding:10px;border-radius:50%;background:none;color:var(--head)}.acct:hover{opacity:1;background:var(--card)}.acct-t{display:none}.acct svg{display:block}'+
  '.acct.in{padding:8px}.acct.in svg{display:none}.acct-a{width:24px;height:24px;border-radius:50%;background:var(--link);color:#fff;font-size:12px;font-weight:600;align-items:center;justify-content:center}.acct.in .acct-a{display:flex}}';
 document.head.appendChild(st);
 var s=session(),a=document.createElement('a'),
  nm=s?who(s.user):'Login';
 a.className='acct'+(s?' in':'');
 a.href=s?'/profile':'/login.html?next='+encodeURIComponent(location.pathname+location.search);
 a.setAttribute('aria-label',s?'Akun saya':'Login');
 a.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><span class="acct-a"></span><span class="acct-t"></span>';
 var paint=function(u){
  var n=u?who(u):'Login',v=u?avatarOf(u):'',e=a.querySelector('.acct-a');
  a.querySelector('.acct-t').textContent=n;
  e.style.backgroundImage=v?'url('+JSON.stringify(v)+')':'';
  if(v){e.style.backgroundSize='cover';e.style.backgroundPosition='center';e.textContent=''}else e.textContent=(Array.from(n)[0]||'?').toUpperCase();
 };
 paint(s&&s.user);
 tl.appendChild(a);
 if(!s)initModal(a);
 else{
  /* Sinkronkan nama/foto dari server: data di localStorage tiap perangkat bisa usang */
  var base=C.supabaseUrl.replace(/\/+$/,''),last=0,retried=false;
  var sync=function(){
   if(Date.now()-last<30000)return;last=Date.now();
   var cur=session();if(!cur||!cur.access_token)return;
   fetch(base+'/auth/v1/user',{headers:{apikey:C.supabaseAnonKey,Authorization:'Bearer '+cur.access_token}}).then(function(r){
    if(r.status===401&&!retried){retried=true;last=0;setTimeout(sync,2500)} /* token kedaluwarsa: beri waktu supabase-js memperbaruinya */
    return r.ok?r.json():null}).then(function(u){
    if(!u||!u.id||u.id!==cur.user.id)return;
    paint(u);
    try{var k='sb-'+ref+'-auth-token',n=JSON.parse(localStorage.getItem(k));
     if(n&&n.user&&n.user.id===u.id&&JSON.stringify(n.user.user_metadata)!==JSON.stringify(u.user_metadata)){n.user=u;localStorage.setItem(k,JSON.stringify(n))}}catch(e){}
   }).catch(function(){});
  };
  sync();
  /* menu akun (dropdown): klik tombol akun -> Profil, Request, Edit profil, Keluar */
  var ms=document.createElement('style');
  ms.textContent='.am{position:fixed;z-index:9998;width:260px;max-width:calc(100vw - 24px);padding:6px 0;border:1px solid var(--line);border-radius:12px;background:var(--card);box-shadow:0 12px 32px rgba(0,0,0,.45)}.am[hidden]{display:none}'+
   '.am-h{padding:14px 16px 12px;border-bottom:1px solid var(--line)}.am-h b{display:block;font-size:14.5px;color:var(--head);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.am-h span{display:block;margin-top:2px;font-size:12px;color:var(--alt);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
   '.am a,.am button{display:flex;align-items:center;gap:12px;width:100%;padding:11px 16px;border:0;background:none;color:var(--body);font:inherit;font-size:14px;text-align:left;cursor:pointer;text-decoration:none}.am a:hover,.am button:hover{background:var(--bg);color:var(--head)}'+
   '.am svg{flex:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
   '.am hr{margin:6px 0;border:0;border-top:1px solid var(--line)}.am .am-o,.am .am-o:hover{color:#f0647a}';
  document.head.appendChild(ms);
  var am=document.createElement('div');am.className='am';am.hidden=true;am.setAttribute('role','menu');
  am.innerHTML='<div class="am-h"><b></b><span></span></div>'+
   '<a href="/profile" role="menuitem"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>Profil Saya</a>'+
   '<a href="/request" role="menuitem"><svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM12 7v6M9 10h6"/></svg>Request</a>'+
   '<a href="/login.html" role="menuitem"><svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>Edit Profil</a><hr>'+
   '<button type="button" class="am-o" role="menuitem"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>Keluar</button>';
  document.body.appendChild(am);
  var place=function(){var r=a.getBoundingClientRect();am.style.top=Math.round(r.bottom+8)+'px';am.style.left=Math.max(12,Math.min(innerWidth-am.offsetWidth-12,r.right-am.offsetWidth))+'px'};
  var close=function(){am.hidden=true;a.setAttribute('aria-expanded','false')};
  var fill=function(){var c=session();if(!c)return;am.querySelector('.am-h b').textContent=who(c.user);am.querySelector('.am-h span').textContent=c.user.email||''};
  a.setAttribute('aria-haspopup','menu');a.setAttribute('aria-expanded','false');
  a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();
   if(!am.hidden){close();return}fill();am.hidden=false;place();a.setAttribute('aria-expanded','true')});
  document.addEventListener('click',function(e){if(!am.hidden&&!am.contains(e.target)&&!a.contains(e.target))close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  window.addEventListener('resize',close);window.addEventListener('scroll',function(){if(!am.hidden)place()},{passive:true});
  am.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('a');if(t)close()});
  am.querySelector('.am-o').onclick=function(){var b=this;b.disabled=true;
   var done=function(){try{localStorage.removeItem('apf_reading')}catch(x){}location.href='/'};
   var go=function(){try{window.supabase.createClient(C.supabaseUrl,C.supabaseAnonKey).auth.signOut().then(done,done)}catch(x){done()}};
   if(window.supabase)return go();
   var sc=document.createElement('script');sc.src='/js/lib.js';sc.onload=go;sc.onerror=done;document.head.appendChild(sc)};
  document.addEventListener('visibilitychange',function(){if(!document.hidden)sync()});
  window.addEventListener('focus',sync);
  window.addEventListener('apf-user',function(e){if(e.detail)paint(e.detail)});
 }
}
/* ---------- popup Login (tombol di header, semua halaman) ---------- */
function initModal(btn){
 var NM0={discord:'Discord',google:'Google',twitter:'Twitter',x:'X',facebook:'Facebook',github:'GitHub'};
 var PV=Array.isArray(C.providers)?C.providers:[],sb0=null,ov=null,mode='in',busy=false;
 var st=document.createElement('style');
 st.textContent='.lm-ov{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.45)}'+
 '.lm-ov{opacity:0;visibility:hidden}.lm-ov.on{opacity:1;visibility:visible}.lm-box{position:relative;width:min(380px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:24px;background:var(--bg);color:var(--body);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow,0 12px 40px rgba(0,0,0,.3))}'+
 '.lm-x{position:absolute;top:10px;right:10px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:none;color:var(--alt);cursor:pointer}.lm-x:hover{background:var(--card);color:var(--head)}'+
 '.lm-x svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}'+
 '.lm-tabs{display:flex;gap:4px;margin:0 28px 18px 0;padding:4px;border-radius:10px;background:var(--card)}'+
 '.lm-tabs button{flex:1;padding:9px 8px;border:0;border-radius:8px;background:none;color:var(--alt);font:600 14px/1.2 inherit;cursor:pointer}'+
 '.lm-tabs button.on{background:var(--bg);color:var(--head);box-shadow:0 1px 3px rgba(0,0,0,.15)}'+
 '.lm-box label{display:block;margin-bottom:12px;font-size:13px;color:var(--alt)}'+
 '.lm-box input{display:block;width:100%;margin-top:6px;padding:11px 12px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--head);font:15px/1.2 inherit;box-sizing:border-box}'+
 '.lm-go{width:100%;margin:4px 0 0;padding:12px;border:0;border-radius:8px;background:var(--head);color:var(--bg);font:600 15px/1.2 inherit;cursor:pointer}'+
 '.lm-go:hover,.lm-oa button:hover{filter:brightness(1.12)}.lm-go:disabled{opacity:.6;cursor:default}'+
 '.lm-lnk{display:block;margin:12px 0 0;text-align:center;font-size:13px}.lm-lnk a{color:var(--link);text-decoration:none}.lm-lnk a:hover{text-decoration:underline}'+
 '.lm-or{margin:16px 0 12px;text-align:center;font-size:12px;color:var(--alt)}'+
 '.lm-oa button{display:flex;justify-content:center;width:100%;margin-bottom:8px;padding:11px;border:0;border-radius:8px;background:var(--alt);color:#fff;font:600 14px/1.2 inherit;cursor:pointer}.lm-oa button.p-discord{background:#5865f2}'+
 '@media(min-width:761px){.lm-ov{transition:opacity .25s ease,visibility .25s}.lm-box{transform:translateY(8px) scale(.98);transition:transform .25s ease}.lm-ov.on .lm-box{transform:none}}'+
 '.lm-m{margin:14px 0 0;font-size:13px;text-align:center;color:var(--body)}.lm-m.err{color:#e5484d}';
 document.head.appendChild(st);

 function client(){return new Promise(function(res,rej){
  if(sb0)return res(sb0);
  function mk(){sb0=window.supabase.createClient(C.supabaseUrl,C.supabaseAnonKey);res(sb0)}
  if(window.supabase)return mk();
  var sc=document.createElement('script');sc.src='/js/lib.js';
  sc.onload=mk;sc.onerror=function(){rej(new Error('Gagal memuat layanan login. Coba lagi.'))};document.head.appendChild(sc)})}

 function build(){
  ov=document.createElement('div');ov.className='lm-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Login');
  ov.innerHTML='<div class="lm-box"><button type="button" class="lm-x" aria-label="Tutup"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'+
  '<div class="lm-tabs"><button type="button" data-t="in">Masuk</button><button type="button" data-t="up">Daftar</button></div>'+
  '<form data-f="in" novalidate><label>Email<input type="email" name="email" autocomplete="email" required></label><label>Kata sandi<input type="password" name="pw" autocomplete="current-password" required></label><button class="lm-go" type="submit">Masuk</button><p class="lm-lnk"><a href="/login.html">Lupa kata sandi?</a></p></form>'+
  '<form data-f="up" novalidate hidden><label>Nama tampilan<input type="text" name="name" maxlength="40" autocomplete="nickname" required></label><label>Email<input type="email" name="email" autocomplete="email" required></label><label>Kata sandi (min. 8 karakter)<input type="password" name="pw" autocomplete="new-password" required></label><label>Ulangi kata sandi<input type="password" name="pw2" autocomplete="new-password" required></label><button class="lm-go" type="submit">Buat akun</button></form>'+
  '<div class="lm-social" hidden><p class="lm-or">atau</p><div class="lm-oa"></div></div><p class="lm-m" hidden></p></div>';
  document.body.appendChild(ov);
  var q=function(s){return ov.querySelector(s)};
  q('.lm-x').onclick=close;
  ov.addEventListener('mousedown',function(e){if(e.target===ov)close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov.classList.contains('on'))close()});
  [].forEach.call(ov.querySelectorAll('.lm-tabs button'),function(b){b.onclick=function(){setMode(b.getAttribute('data-t'))}});
  var oa=q('.lm-oa');
  PV.forEach(function(p){var b=document.createElement('button');b.type='button';b.className='p-'+p.replace(/[^a-z0-9]/gi,'');b.textContent='Lanjut dengan '+(NM0[p]||p);
   b.onclick=function(){if(busy)return;msg('');
    client().then(function(sb){return sb.auth.signInWithOAuth({provider:p,options:{redirectTo:location.origin+'/login.html?next='+encodeURIComponent(location.pathname+location.search)}})})
    .then(function(x){if(x&&x.error)msg(human(x.error),true)}).catch(function(e){msg(human(e),true)})};oa.appendChild(b)});
  q('.lm-social').hidden=!PV.length;
  [].forEach.call(ov.querySelectorAll('form'),function(f){f.addEventListener('submit',function(e){e.preventDefault();submit(f)})});
 }
 function msg(t,err){var m=ov.querySelector('.lm-m');m.hidden=!t;m.textContent=t||'';m.className='lm-m'+(err?' err':'')}
 function setMode(m){mode=m;ov.querySelector('[data-f="in"]').hidden=(m!=='in');ov.querySelector('[data-f="up"]').hidden=(m!=='up');
  [].forEach.call(ov.querySelectorAll('.lm-tabs button'),function(b){b.className=b.getAttribute('data-t')===m?'on':''});msg('');}
 function submit(f){if(busy)return;var el=f.elements,b=f.querySelector('.lm-go'),mailRe=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  msg('');busy=true;b.disabled=true;
  Promise.resolve().then(function(){
   var e=el.email.value.trim();
   if(!mailRe.test(e))throw new Error('Format email tidak valid.');
   if(f.getAttribute('data-f')==='in')return client().then(function(sb){return sb.auth.signInWithPassword({email:e,password:el.pw.value})}).then(function(x){if(x.error)throw x.error;location.reload()});
   var n=el.name.value.trim();
   if(!n)throw new Error('Nama tampilan wajib diisi.');
   if(!domainOk(e))throw new Error(DOMAIN_MSG);
   if(/(admin|moderator|staff|owner|allpirate|fletro)/i.test(n.replace(/[^a-z0-9]/gi,'')))throw new Error('Nama ini tidak diperbolehkan.');
   if(el.pw.value.length<8)throw new Error('Kata sandi minimal 8 karakter.');
   if(el.pw.value!==el.pw2.value)throw new Error('Kata sandi tidak sama.');
   return client().then(function(sb){return sb.auth.signUp({email:e,password:el.pw.value,options:{data:{name:n},emailRedirectTo:location.origin+'/login.html'}})}).then(function(x){
    if(x.error)throw x.error;
    if(x.data.session){location.reload();return}
    if(x.data.user&&x.data.user.identities&&!x.data.user.identities.length)throw new Error('already registered');
    setMode('in');msg('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.')})})
  .catch(function(err){msg(human(err),true)}).then(function(){busy=false;b.disabled=false})}
 function open(){if(!ov)build();document.body.style.overflow='hidden';setMode('in');void ov.offsetWidth;ov.classList.add('on')}
 function close(){ov.classList.remove('on');document.body.style.overflow=''}
 btn.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button===1)return;e.preventDefault();open()});
}

if(!isLogin)return;

/* ---------- halaman login ---------- */
var $=function(i){return document.getElementById(i)};
var P=Array.isArray(C.providers)?C.providers:[],NM={discord:'Discord',facebook:'Facebook'};
var r=document.documentElement;

var H={in:['Masuk ke akun','Masuk untuk berkomentar dan menyimpan aktivitasmu.'],
 up:['Buat akun baru','Gratis. Cukup nama, email, dan kata sandi.'],
 fg:['Atur ulang kata sandi','Kami kirim tautan reset ke email akunmu.'],
 new:['Kata sandi baru','Masukkan kata sandi baru untuk akunmu.'],
 me:['Info akun','']};
function say(text,err){var m=$('msg');m.hidden=!text;m.textContent=text||'';m.className=err?'err':''}
function view(v){
 say('');$('acc').className='acc'+(v==='me'?' wide':'');
 ['in','up','fg','new'].forEach(function(k){$('f-'+k).hidden=(k!==v)});
 $('me').hidden=(v!=='me');
 $('oauth').hidden=!(v==='in'||v==='up')||!P.length;
 $('tabs').hidden=!(v==='in'||v==='up');
 [].forEach.call($('tabs').children,function(b){b.className=b.getAttribute('data-v')===v?'on':''});
 $('h').textContent=H[v][0];$('sub').textContent=H[v][1];$('sub').hidden=!H[v][1]}
[].forEach.call($('tabs').children,function(b){b.onclick=function(){view(b.getAttribute('data-v'))}});
[].forEach.call(document.querySelectorAll('[data-go]'),function(b){b.onclick=function(){view(b.getAttribute('data-go'))}});

var RES=/(admin|moderator|staff|owner|allpirate|fletro)/i;
function reserved(n){return RES.test(n.replace(/[^a-z0-9]/gi,''))}
function nextUrl(){var n=new URLSearchParams(location.search).get('next')||'/';return (n.charAt(0)==='/'&&n.charAt(1)!=='/'&&n.charAt(1)!=='\\')?n:'/'}
function human(e){var m=String(e&&e.message||e||'');
 if(/invalid login/i.test(m))return 'Email atau kata sandi salah.';
 if(/not confirmed/i.test(m))return 'Email belum dikonfirmasi. Cek kotak masuk (dan folder spam).';
 if(/already registered|already been registered/i.test(m))return 'Email ini sudah terdaftar. Coba masuk.';
 if(/database error saving new user|domain email/i.test(m))return DOMAIN_MSG;
 if(/rate limit|too many/i.test(m))return 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
 if(/password/i.test(m)&&/(least|short|weak)/i.test(m))return 'Kata sandi terlalu lemah. Gunakan minimal 8 karakter.';
 if(/row-level security|policy/i.test(m))return 'Izin upload belum diatur. Jalankan supabase_avatar.sql di Supabase.';
 if(/bucket not found/i.test(m))return 'Penyimpanan foto belum dibuat. Jalankan supabase_avatar.sql di Supabase.';
 if(/mime|not supported|invalid/i.test(m)&&/image|type|mime/i.test(m))return 'Format gambar tidak didukung.';
 if(/exceed|too large|maximum|payload/i.test(m))return 'Ukuran gambar terlalu besar.';
 return 'Terjadi kesalahan: '+m}

if(!ok||!window.supabase){say('Login belum aktif: isi supabaseUrl dan supabaseAnonKey di js/config.js.',true);
 ['f-in','f-up','f-fg','f-new'].forEach(function(i){$(i).hidden=true});$('tabs').hidden=true;return}

var sb=supabase.createClient(C.supabaseUrl,C.supabaseAnonKey);
var recovery=/type=recovery/.test(location.hash);
var cu=null;
function showMe(u){cu=u;setPic(u);closeEdit('name');closeEdit('pw');$('me-n').textContent=who(u);$('f-prof').elements.name.value=who(u);$('me-e').textContent=u.email;view('me')}

sb.auth.onAuthStateChange(function(ev){if(ev==='PASSWORD_RECOVERY'){recovery=true;view('new')}});
if(P.length){var o=$('oauth');o.innerHTML='<p class="or">atau</p>';
 P.forEach(function(p){var b=document.createElement('button');b.type='button';b.className='oa p-'+p.replace(/[^a-z0-9]/gi,'');b.textContent='Lanjut dengan '+(NM[p]||p);
  b.onclick=function(){sb.auth.signInWithOAuth({provider:p,options:{redirectTo:location.origin+'/login.html?next='+encodeURIComponent(nextUrl())}}).then(function(x){if(x.error)say(human(x.error),true)})};o.appendChild(b)})}
sb.auth.getSession().then(function(x){var u=x.data&&x.data.session&&x.data.session.user;
 if(recovery)view('new');else if(u){if(new URLSearchParams(location.search).has('next'))location.replace(nextUrl());else{showMe(u);sb.auth.getUser().then(function(x){var n=x.data&&x.data.user;if(n&&n.id===u.id&&$('f-prof').hidden&&$('f-pw').hidden&&(JSON.stringify(n.user_metadata)!==JSON.stringify(u.user_metadata)||n.email!==u.email))showMe(n)}).catch(function(){})}}else view('in')});

function run(form,fn){
 form.addEventListener('submit',function(e){e.preventDefault();
  var b=form.querySelector('.go'),f=form.elements;say('');b.disabled=true;
  Promise.resolve().then(function(){return fn(f)}).catch(function(err){say(human(err),true)}).then(function(){b.disabled=false})})}
function need(c,m){if(!c)throw new Error(m)}
var mail=function(v){return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)};

run($('f-in'),function(f){
 need(mail(f.email.value.trim()),'Format email tidak valid.');
 return sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.pw.value}).then(function(x){
  if(x.error)throw x.error;location.href=nextUrl()})});

run($('f-up'),function(f){
 var n=f.name.value.trim(),e=f.email.value.trim();
 need(n,'Nama tampilan wajib diisi.');need(!reserved(n),'Nama ini tidak diperbolehkan.');need(mail(e),'Format email tidak valid.');need(domainOk(e),DOMAIN_MSG);
 need(f.pw.value.length>=8,'Kata sandi minimal 8 karakter.');need(f.pw.value===f.pw2.value,'Kata sandi tidak sama.');
 return sb.auth.signUp({email:e,password:f.pw.value,options:{data:{name:n},emailRedirectTo:location.origin+'/login.html'}}).then(function(x){
  if(x.error)throw x.error;
  if(x.data.session){location.href=nextUrl();return}
  if(x.data.user&&x.data.user.identities&&!x.data.user.identities.length)throw new Error('already registered');
  view('in');say('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.')})});

run($('f-fg'),function(f){
 var e=f.email.value.trim();need(mail(e),'Format email tidak valid.');
 return sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin+'/login.html'}).then(function(x){
  if(x.error)throw x.error;say('Jika email terdaftar, tautan reset sudah dikirim.')})});

run($('f-new'),function(f){
 need(f.pw.value.length>=8,'Kata sandi minimal 8 karakter.');
 return sb.auth.updateUser({password:f.pw.value}).then(function(x){
  if(x.error)throw x.error;history.replaceState(null,'',location.pathname);location.href='/'})});

function nameOk(n){if(!reserved(n))return Promise.resolve(true);
 return sb.rpc('is_admin').then(function(x){return !x.error&&x.data===true},function(){return false})}
run($('f-prof'),function(f){
 var n=f.name.value.trim();
 need(n.length>=2,'Nama minimal 2 karakter.');
 return nameOk(n).then(function(ok){need(ok,'Nama ini tidak diperbolehkan.');
  return sb.auth.updateUser({data:{display_name:n}})}).then(function(x){
  if(x.error)throw x.error;
  $('me-n').textContent=n;if(x.data&&x.data.user){cu=x.data.user;setPic(cu)}closeEdit('name');
  var done=function(){say('Nama diperbarui.')};
  return sb.rpc('sync_my_comments').then(done,done)})});

function setPic(u){var el=$('pic'),a=avatarOf(u);
 el.style.backgroundImage=a?'url('+JSON.stringify(a)+')':'';
 el.textContent=a?'':(Array.from(who(u))[0]||'?').toUpperCase();
 $('pic-rm').hidden=!(u.user_metadata&&u.user_metadata.avatar_custom)}
/* potong persegi 256px + simpan ulang sebagai WebP (JPEG bila browser tak bisa WebP): membuang metadata & memastikan ini gambar asli */
function square(file){return new Promise(function(res,rej){
 var url=URL.createObjectURL(file),im=new Image();
 im.onload=function(){URL.revokeObjectURL(url);
  var w=im.naturalWidth,h=im.naturalHeight,m=Math.min(w,h),c=document.createElement('canvas'),x=c.getContext('2d');
  c.width=c.height=256;x.fillStyle='#fff';x.fillRect(0,0,256,256);x.drawImage(im,(w-m)/2,(h-m)/2,m,m,0,0,256,256);
  encode(c).then(res,rej)};
 im.onerror=function(){URL.revokeObjectURL(url);rej(new Error('File bukan gambar yang valid.'))};
 im.src=url})}
function pbusy(b){$('pic-up').disabled=b;$('pic-pick').disabled=b;$('pic-rm').disabled=b}
function picDone(msg){return function(x){if(x.error)throw x.error;cu=x.data.user;setPic(cu);
 var d=function(){say(msg)};return sb.rpc('sync_my_comments').then(d,d)}}
$('pic-up').onclick=function(){$('pic-file').click()};
$('pic-file').onchange=function(){var inp=$('pic-file'),f=inp.files[0];inp.value='';if(!f)return;
 say('Mengunggah foto…');pbusy(true);
 Promise.resolve().then(function(){
  need(/^image\/(png|jpeg|webp)$/.test(f.type),'Gunakan gambar PNG, JPG, atau WebP.');
  need(f.size<=8*1048576,'Ukuran file maksimal 8 MB.');return square(f)}).then(function(b){
  return put(b)}).then(picDone('Foto diperbarui.'))
 .catch(function(e){say(human(e),true)}).then(function(){pbusy(false)})};
$('pic-rm').onclick=function(){say('');pbusy(true);
 direct('DELETE','avatars',JSON.stringify({prefixes:[cu.id+'/avatar']}),{'Content-Type':'application/json'}).then(function(){return sb.auth.updateUser({data:{avatar_custom:null}})})
 .then(picDone('Foto dihapus.')).catch(function(e){say(human(e),true)}).then(function(){pbusy(false)})};

function encode(c){return new Promise(function(res,rej){c.toBlob(function(b){if(b&&b.type==='image/webp')return res(b);
 c.toBlob(function(j){j?res(j):rej(new Error('Gagal memproses gambar.'))},'image/jpeg',.88)},'image/webp',.85)})}
/* error diberi label langkah supaya kelihatan bagian mana yang gagal */
function stepErr(st,e){console.error('[avatar] '+st,e);var m=(e&&(e.message||e.error))||String(e);
 var c=e&&(e.status||e.statusCode);return new Error('['+st+'] '+m+(c?' (kode '+c+')':''))}
/* Upload/hapus foto profil lewat proxy /sb (supabase.co diblokir sebagian ISP), memakai fetch langsung agar error server terlihat jelas */
var DIRECT=C.supabaseUrl.replace(/\/+$/,'');
function direct(method,path,body,extra){
 return sb.auth.getSession().then(function(x){
  var tok=x.data&&x.data.session&&x.data.session.access_token;
  if(!tok)throw new Error('Sesi login habis. Silakan masuk lagi.');
  var h=Object.assign({apikey:C.supabaseAnonKey,Authorization:'Bearer '+tok},extra||{});
  return fetch(DIRECT+'/storage/v1/object/'+path,{method:method,headers:h,body:body});
 }).then(function(r){return r.text().then(function(t){
  var j=null;try{j=JSON.parse(t)}catch(e){}
  if(!r.ok)throw new Error((j&&(j.message||j.error))||('Server membalas '+r.status+': '+t.slice(0,120)));
  return j})});
}
function put(b){var path=cu.id+'/avatar';
 return direct('POST','avatars/'+path,b,{'Content-Type':b.type,'x-upsert':'true','cache-control':'max-age=3600'}).then(function(){
  var url=DIRECT+'/storage/v1/object/public/avatars/'+path+'?v='+Date.now();
  return sb.auth.updateUser({data:{avatar_custom:url}}).then(function(r){
   if(r.error)throw stepErr('2: simpan ke profil',r.error);return r},function(e){throw stepErr('2: simpan ke profil',e)})},
  function(e){throw stepErr('1: upload ke storage',e)})}
/* avatar bawaan: digambar di browser lalu diunggah lewat jalur yang sama dengan foto sendiri */
var PRESETS=['/images/avatars/1.webp','/images/avatars/2.webp','/images/avatars/3.webp','/images/avatars/4.webp','/images/avatars/5.webp','/images/avatars/6.webp','/images/avatars/7.webp','/images/avatars/8.webp'];
function fromSrc(src){return new Promise(function(res,rej){var im=new Image();
 im.onload=function(){var w=im.naturalWidth,h=im.naturalHeight,m=Math.min(w,h),c=document.createElement('canvas'),x=c.getContext('2d');
  c.width=c.height=256;x.fillStyle='#fff';x.fillRect(0,0,256,256);x.drawImage(im,(w-m)/2,(h-m)/2,m,m,0,0,256,256);res(c)};
 im.onerror=function(){rej(new Error('Gambar avatar tidak ditemukan.'))};im.src=src})}
$('pic-pick').onclick=function(){var g=$('presets');
 if(!g.firstChild)PRESETS.forEach(function(src,i){var b=document.createElement('button'),im=new Image();
  b.type='button';b.setAttribute('aria-label','Avatar '+(i+1));im.alt='';im.src=src;b.appendChild(im);
  b.onclick=function(){say('Menyimpan avatar…');pbusy(true);
   fromSrc(src).then(encode).then(put).then(picDone('Avatar diperbarui.')).catch(function(e){say(human(e),true)}).then(function(){pbusy(false);g.hidden=true})};
  g.appendChild(b)});
 g.hidden=!g.hidden};

function closeEdit(k){var f=$(k==='name'?'f-prof':'f-pw'),b=document.querySelector('[data-edit="'+k+'"]');
 f.hidden=true;if(k==='name'&&cu)f.elements.name.value=who(cu);else f.reset();if(b)b.hidden=false}
[].forEach.call(document.querySelectorAll('[data-edit]'),function(b){b.onclick=function(){
 var f=$(b.getAttribute('data-edit')==='name'?'f-prof':'f-pw'),i=f.querySelector('input');say('');f.hidden=false;b.hidden=true;if(i)i.focus()}});
[].forEach.call(document.querySelectorAll('[data-cancel]'),function(b){b.onclick=function(){closeEdit(b.getAttribute('data-cancel'))}});
run($('f-pw'),function(f){
 need(f.pw.value.length>=8,'Kata sandi minimal 8 karakter.');need(f.pw.value===f.pw2.value,'Kata sandi tidak sama.');
 return sb.auth.updateUser({password:f.pw.value}).then(function(x){if(x.error)throw x.error;closeEdit('pw');say('Kata sandi diperbarui.')})});

$('out').onclick=function(){sb.auth.signOut().then(function(){location.href='/'})};
})();

/* ---------- Pengumuman: isi dari /data/announcement.json ("type": general | update | notification) ---------- */
(function(){
var tl=document.querySelector('.tools');if(!tl)return;
fetch('/data/announcement.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return []}).then(function(d){
 var a=(Array.isArray(d)?d:[]).filter(function(x){return x&&x.title});
 var TABS=[['general','Umum'],['update','Update situs'],['notification','Notifikasi']],KEY='apf_ann_read',read=[];
 try{read=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}if(!Array.isArray(read))read=[];
 var typeOf=function(p){return p.type==='update'||p.type==='notification'?p.type:'general'},idOf=function(p){return p.key||p.title+'|'+(p.date||'')};
 var unread=function(t){return a.some(function(p){return (!t||typeOf(p)===t)&&read.indexOf(idOf(p))<0})};
 var el=function(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n};
 var st=el('style','','.an-b{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;min-width:38px;margin-left:6px;padding:0;border:0;border-radius:20px;background:none;color:var(--head);font:600 13px/1 inherit;cursor:pointer;flex:none}.an-b span{display:none}.tools .an-b{padding:0;border-radius:20px}'+
  '.an-b svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.an-b.new:after{content:"";position:absolute;top:3px;right:3px;width:9px;height:9px;border-radius:50%;background:#f0647a}'+
  '@media(min-width:1100px){.tools .an-b{padding:0 18px;background:var(--link);color:#fff}.tools .an-b:hover{background:var(--link);filter:brightness(1.1)}.an-b span{display:inline}}'+
  '@media(max-width:760px){.an-b{order:0;margin:0 -6px 0 -8px;width:40px;height:40px}}'+
  '.an-p{position:fixed;z-index:9998;width:500px;max-width:calc(100vw - 24px);border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--body);box-shadow:0 16px 40px rgba(0,0,0,.5);overflow:hidden}.an-p[hidden]{display:none}'+
  '.an-t{display:flex;gap:4px;margin:18px 20px 0;padding:6px;border-radius:12px;background:var(--bg)}.an-t button{position:relative;flex:1;padding:11px 6px;border:0;border-radius:9px;background:none;color:var(--alt);font:600 12px/1.2 inherit;cursor:pointer}.an-t button.on{background:var(--link);color:#fff}'+
  '.an-l{height:320px;max-height:calc(100vh - 250px);overflow:auto;padding:10px 20px}.an-i{padding:14px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.an-i:last-child{border:0}.an-i h3{margin:0;font-size:15px;color:var(--head)}.an-i.new h3:before{content:"";display:inline-block;width:7px;height:7px;margin-right:8px;border-radius:50%;background:#f0647a;vertical-align:middle}'+
  '.an-i small{color:var(--alt)}.an-i p{margin:8px 0 0;font-size:14px;line-height:1.6;white-space:pre-line}.an-i a{display:inline-block;margin-top:8px;color:var(--link);font-weight:600}'+
  '.an-e{display:flex;height:100%;align-items:center;justify-content:center;color:var(--alt);font-size:14px}.an-r{display:block;width:100%;padding:18px;border:0;border-top:1px solid var(--line);background:none;color:var(--alt);font:600 13px/1 inherit;cursor:pointer}.an-r:hover{color:var(--head)}');
 document.head.appendChild(st);
 var b=el('button','an-b');b.type='button';b.setAttribute('aria-label','Pengumuman');b.setAttribute('aria-expanded','false');
 b.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 11v3h4l9 5V6L7 11zM19 9.5a4 4 0 0 1 0 6M7 14l1 6h3l-1-5"/></svg>';b.appendChild(el('span','','Pengumuman'));
 var o=el('div','an-p'),tabs=el('div','an-t'),list=el('div','an-l'),mark=el('button','an-r','Tandai semua dibaca'),cur='general';
 o.hidden=true;o.setAttribute('role','dialog');o.setAttribute('aria-label','Pengumuman');mark.type='button';
 var draw=function(){
  b.classList.toggle('new',unread());
  [].forEach.call(tabs.children,function(t){t.className=t.getAttribute('data-t')===cur?'on':''});
  list.textContent='';
  var rows=a.filter(function(p){return typeOf(p)===cur});
  if(!rows.length){list.appendChild(el('div','an-e',cur==='notification'?'Tidak ada notifikasi':'Belum ada pengumuman'));return}
  rows.forEach(function(p){var i=el('div','an-i'+(read.indexOf(idOf(p))<0?' new':''));i.appendChild(el('h3','',p.title));if(p.date)i.appendChild(el('small','',p.date));if(p.text)i.appendChild(el('p','',p.text));
   if(/^(https?:\/\/|\/(?!\/))/.test(p.url||'')){var l=el('a','','Selengkapnya');l.href=p.url;i.appendChild(l)}list.appendChild(i)})};
 TABS.forEach(function(t){var x=el('button','',t[1]);x.type='button';x.setAttribute('data-t',t[0]);x.onclick=function(e){e.stopPropagation();cur=t[0];draw()};tabs.appendChild(x)});
 mark.onclick=function(){read=a.map(idOf);try{localStorage.setItem(KEY,JSON.stringify(read))}catch(e){}draw()};
 o.appendChild(tabs);o.appendChild(list);o.appendChild(mark);document.body.appendChild(o);

 /* PC: di header kanan, sebelum tombol akun. HP: di kiri, di samping tombol menu. */
 var mq=window.matchMedia('(max-width:760px)'),bar=tl.parentNode;
 var place=function(){
  if(!mq.matches){tl.insertBefore(b,tl.querySelector('.acct'));return}
  var menu=bar.querySelector('#menu');bar.insertBefore(b,menu?menu.nextSibling:bar.firstChild)};
 place();draw();if(mq.addEventListener)mq.addEventListener('change',place);

 /* Kabar request milik pengguna yang login (diterima / selesai / ditolak), masuk ke tab Notifikasi */
 var C=window.APF_CONFIG||{},HEAD={processing:'Request diterima',done:'Request selesai',rejected:'Request ditolak'},client=null,last=0;
 var logged=function(){try{var ref=new URL(C.supabaseUrl,location.href).hostname.split('.')[0];var v=JSON.parse(localStorage.getItem('sb-'+ref+'-auth-token'));return !!(v&&v.user)}catch(e){return false}};
 var getLib=function(){return new Promise(function(res,rej){if(window.supabase)return res();var sc=document.createElement('script');sc.src='/js/lib.js';sc.onload=function(){res()};sc.onerror=rej;document.head.appendChild(sc)})};
 var loadReq=function(){
  if(!logged()||Date.now()-last<30000)return;last=Date.now();
  getLib().then(function(){
   client=client||window.supabase.createClient(C.supabaseUrl,C.supabaseAnonKey);
   return client.auth.getSession().then(function(x){
    var u=x.data&&x.data.session&&x.data.session.user;if(!u)return;
    return client.from('requests').select('id,title,status,admin_note,created_at').eq('user_id',u.id).in('status',['processing','done','rejected']).order('created_at',{ascending:false}).limit(30).then(function(r){
     if(r.error)return;
     a=a.filter(function(p){return !p.req}).concat((r.data||[]).map(function(q){
      return {req:true,type:'notification',key:'req:'+q.id+':'+q.status+':'+(q.admin_note||''),title:HEAD[q.status]+': '+q.title,
       date:'Dikirim '+new Date(q.created_at).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}),
       text:q.admin_note?(q.status==='rejected'?'Alasan: ':'Admin: ')+q.admin_note:'',url:'/request'}}));
     draw();
    })})
  }).catch(function(){});
 };
 loadReq();
 document.addEventListener('visibilitychange',function(){if(!document.hidden)loadReq()});

 var close=function(){o.hidden=true;b.setAttribute('aria-expanded','false')};
 var pos=function(){var r=b.getBoundingClientRect();o.style.top=Math.round(r.bottom+10)+'px';o.style.left=Math.max(12,Math.min(innerWidth-o.offsetWidth-12,r.right-o.offsetWidth+40))+'px'};
 b.onclick=function(){if(!o.hidden){close();return}o.hidden=false;pos();loadReq();b.setAttribute('aria-expanded','true')};
 document.addEventListener('click',function(e){if(!o.hidden&&!o.contains(e.target)&&!b.contains(e.target))close()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 window.addEventListener('resize',close);window.addEventListener('scroll',function(){if(!o.hidden)pos()},{passive:true});
});
})();

/* Tautan "Tags" di menu header */
(function(){var n=document.querySelector('header nav');if(!n||n.querySelector('a[href="/tags"]'))return;var a=document.createElement('a');a.href='/tags';a.textContent='Tags';n.appendChild(a)})();
