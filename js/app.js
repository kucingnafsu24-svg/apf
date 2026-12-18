(function(){
var r=document.documentElement;
var MODE=window.APF_MODE||{comic:false,data:'/data/posts.json',base:'/g/',home:'/'};
var dummy={style:{},children:[],classList:{add:function(){},remove:function(){},toggle:function(){return false},contains:function(){return false}},addEventListener:function(){},scrollTo:function(){},focus:function(){}};
var $=function(i){var e=document.getElementById(i);return e||(i==='posts'||i==='pop'||i==='labels'||i==='article'?null:dummy)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var fmt=function(d){var s=String(d==null?'':d).trim(),x=/^\d{4}-\d{2}-\d{2}/.test(s)?new Date(s.slice(0,10)+'T00:00:00'):new Date(s);
 return isNaN(x)?'':x.toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'})}; /* tanggal tak terbaca -> kosong, bukan "Invalid Date" */

function withCounts(P){
 var C=window.APF_CONFIG;
 if(!Array.isArray(P)||!C||!C.supabaseUrl||/GANTI/.test(C.supabaseUrl))return P;
 return fetch(C.supabaseUrl+'/rest/v1/comment_counts?select=post_slug,total',{headers:{apikey:C.supabaseAnonKey}})
  .then(function(r){return r.ok?r.json():null}).then(function(a){
   if(!Array.isArray(a))return P;
   var m={};a.forEach(function(x){m[x.post_slug]=x.total});
   P.forEach(function(p){if(p&&p.slug)p.comments=m[window.APF_CKEY(p.slug)]||0});
   return P}).catch(function(){return P});
}
fetch(MODE.data).then(function(x){return x.json()}).then(withCounts).then(init).catch(function(e){
 var m=$('posts')||$('article');if(m)m.innerHTML='<div class="empty">Gagal memuat artikel. Periksa '+MODE.data.slice(1)+' (kemungkinan ada koma berlebih, kurung kurang, atau tanda kutip salah).<br><small>'+esc(e&&e.message||e)+'</small></div>';console.error(e)});

var UILANG='id';try{var sl=localStorage.getItem('apf-ui-lang');UILANG=sl==='en'||sl==='ja'?sl:'id'}catch(e){}
function init(P){
if(!Array.isArray(P))P=[];
var ciu=function(a){var z={};return a.filter(function(x){var k=String(x).trim().toLowerCase();if(z[k])return false;z[k]=1;return true})};
P=P.filter(Boolean).map(function(p){
 p.title=p.title||'Tanpa judul';
 p.slug=p.slug||p.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 p.slug=String(p.slug).toLowerCase();
 /* versi bahasa lain (opsional) di JSON, dipakai sesuai tombol ID/EN yang aktif; slug tetap:
    "en": {"title","excerpt","content","videos":[judul tiap video]}  -> dipakai saat EN aktif (post aslinya berbahasa Indonesia)
    "id": {...sama...}                                              -> dipakai saat ID aktif (post aslinya berbahasa Inggris)
    "ja": {...sama...}                                              -> dipakai saat JA aktif (bila kosong: pakai "en", lalu teks asli)
    "lang": "ja"                                                    -> bahasa asli post (bila tidak diisi dianggap Indonesia) */
 var isO=function(x){return x&&typeof x==='object'&&!Array.isArray(x)};
 if(isO(p.en)||isO(p.id)||isO(p.ja))window.APF_HAS_EN=true;
 var base=String(p.lang||'').toLowerCase();  /* bahasa asli post ("id", "en", "ja"); bila sama dengan tombol yang aktif, teks asli dipakai apa adanya */
 var e=base===UILANG?null:UILANG==='en'?p.en:UILANG==='ja'?(isO(p.ja)?p.ja:p.en):p.id;
 if(isO(e)){if(e.title)p.title=String(e.title);if(e.content!=null)p.content=String(e.content);
  p.excerpt=e.excerpt!=null?String(e.excerpt):(e.content!=null?'':p.excerpt);
  if(Array.isArray(e.videos)&&Array.isArray(p.videos))p.videos=p.videos.map(function(v,i){return e.videos[i]&&v&&typeof v==='object'?Object.assign({},v,{title:String(e.videos[i])}):v})}
 p.author=p.author||'Admin';
 p.hasLabels=!!(p.labels&&p.labels.length);
 p.labels=p.hasLabels?ciu(p.labels):['Umum'];
 p.date=p.date||new Date().toISOString().slice(0,10);
 p.comments=+p.comments||0;
 p.content=String(p.content==null?'':p.content).trim();
 /* deskripsi otomatis bila "excerpt" kosong: ambil dari awal isi artikel (tanpa HTML/kode) */
 p.excerpt=String(p.excerpt||'').trim();
 if(!p.excerpt&&p.content){
  var tx=p.content.replace(/<(script|style|pre|code)[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]*>/g,' ').replace(/\[[^\]]*\]/g,' ').replace(/https?:\/\/\S+/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
  if(tx.length>150){tx=tx.slice(0,150);var sp=tx.lastIndexOf(' ');if(sp>90)tx=tx.slice(0,sp);tx=tx.replace(/[\s,.;:\-]+$/,'')+'…'}
  p.excerpt=tx}
 p.thumb=p.thumb||{cls:'t1',title:p.title.slice(0,14),sub:''};
 p.thumb.cls=p.thumb.cls||'t1';p.thumb.title=p.thumb.title||'';p.thumb.sub=p.thumb.sub||'';
 var tg={};
 if(p.tags&&typeof p.tags==='object'&&!Array.isArray(p.tags)){Object.keys(p.tags).forEach(function(k){
  var a=ciu([].concat(p.tags[k]).map(function(x){return String(x).trim()}).filter(Boolean)),kk=k.toLowerCase();
  if(a.length)tg[kk]=ciu((tg[kk]||[]).concat(a))})}
 if(tg.file){tg.category=ciu((tg.category||[]).concat(tg.file));delete tg.file}
 p.tags=tg;
 return p});
/* hidden:true -> hanya disembunyikan dari daftar beranda (index). Tetap muncul di pencarian, kategori, label, dan bisa dibuka lewat /g/slug */
var isHid=function(p){return p.hidden===true||p.hidden==='true'};
var HID=[];
var GN={artist:'Artist',genre:'Genre',category:'Category'},TG=(window.APF_CONFIG&&window.APF_CONFIG.tagGroups)||{};
Object.keys(TG).forEach(function(k){GN[k.toLowerCase()]=TG[k]});
function gname(k){return GN[k]||(k.charAt(0).toUpperCase()+k.slice(1))}
var PRETTY={};['artist','genre','category','parody','tag','cosplayer','game pc','language','publisher','developer','vtubers','vtuber','youtubers','youtuber'].forEach(function(g){PRETTY[g]=1});
function tlink(k,v){k=String(k).toLowerCase();if(MODE.comic||MODE.font||(MODE.channel&&!/^(vtubers?|youtubers?)$/.test(k)))return MODE.home+'?tag='+encodeURIComponent(k+':'+v);return PRETTY[k]?'/'+encodeURIComponent(k.replace(/\s+/g,'-'))+'/'+encodeURIComponent(v):'/?tag='+encodeURIComponent(k+':'+v)}
function llink(l){if(MODE.comic||MODE.channel||MODE.font)return MODE.home+'?label='+encodeURIComponent(l);return '/label/'+encodeURIComponent(l)}
function labelFromUrl(){var q=new URLSearchParams(location.search).get('label');if(q)return q;
 var m=location.pathname.match(/^\/label\/([^\/]+)\/?$/i);if(!m)return '';try{return decodeURIComponent(m[1])}catch(e){return m[1]}}
function tagFromUrl(){var q=new URLSearchParams(location.search).get('tag');if(q)return q;
 var m=location.pathname.match(/^\/([^\/]+)\/([^\/]+)\/?$/);if(!m)return '';
 try{var g=decodeURIComponent(m[1]).toLowerCase().replace(/-/g,' '),v=decodeURIComponent(m[2])}catch(e){return ''}
 return PRETTY[g]?g+':'+v:''}
/* warna pinggir tag: jenis yang sudah punya warna di CSS dipakai apa adanya, jenis lain (character, vtubers, parody, ...) dapat warna tetap dari namanya */
var TCOL={artist:1,genre:1,file:1,category:1,label:1};
function tcls(k){k=String(k).toLowerCase().replace(/[^a-z0-9]/g,'');if(TCOL[k])return 'tg-'+k;var h=0;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return 'tg-'+k+' tg-c'+(h%8)}
function chips(p){var ks=Object.keys(p.tags);if(!ks.length)return '';
 return '<div class="tagrows">'+ks.map(function(k){return '<div class="tagrow"><span>'+esc(gname(k))+'</span>'+
  p.tags[k].map(function(v){return '<a class="tg '+tcls(k)+'" href="'+tlink(k,v)+'">'+esc(v)+'</a>'}).join('')+'</div>'}).join('')+'</div>'}
function thumb(p,big){var b=p.comments?'<span class="badge"><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L3 20l1-4.6A8 8 0 1 1 21 12z"/></svg>'+p.comments+'</span>':'';
 if(p.image)return '<'+(big?'div':'a href="'+MODE.base+encodeURIComponent(p.slug)+'"')+' class="thumb">'+b+'<img src="'+esc(p.image)+'"'+(p.imageFull?' data-full="'+esc(p.imageFull)+'"':'')+' alt="" loading="lazy"></'+(big?'div':'a')+'>';
 var st=p.thumb.title.length>6?' style="font-size:'+(big?36:18)+'px"':'';
 return '<'+(big?'div':'a href="'+MODE.base+encodeURIComponent(p.slug)+'"')+' class="thumb '+p.thumb.cls+'">'+b+'<span><strong'+st+'>'+esc(p.thumb.title)+'</strong><small>'+esc(p.thumb.sub)+'</small></span></'+(big?'div':'a')+'>'}
function avatar(p){var C=window.APF_CONFIG||{},u=p.authorImage||(C.authors&&C.authors[p.author]);
 return u?'<img class="av" src="'+esc(u)+'" alt="" loading="lazy">':'<span class="av">'+esc(p.author[0])+'</span>'}
/* Video: satu tombol per video/episode, pilihan server digabung dalam satu dropdown.
   Format posts.json:
   "videos":[ {"title":"Episode 1","servers":[{"name":"Server 1","url":"https://..."},{"name":"Server 2","url":"https://..."}]} ]
   Bentuk lama {title,url} atau "https://..." tetap bisa; entri dengan title sama otomatis digabung jadi satu video. */
var VG=[];
function vlist(p){var g=[],m={};
 (Array.isArray(p.videos)?p.videos:[]).forEach(function(v,i){
  var o=typeof v==='string'?{url:v}:(v||{}),raw=Array.isArray(o.servers)?o.servers:(Array.isArray(o.urls)?o.urls:null),title=String(o.title||('Server '+(i+1)));
  var ss=(raw||[o]).map(function(x){var q=typeof x==='string'?{url:x}:(x||{});return {name:String((raw?(q.name||q.title):'')||q.server||''),url:String(q.url||'')}}).filter(function(x){return /^(https:\/\/|\/(?!\/))/.test(x.url)});
  if(!ss.length)return;
  if(m[title])m[title].s=m[title].s.concat(ss);else{m[title]={title:title,s:ss,poster:String(o.poster||o.thumbnail||'')};g.push(m[title])}});
 g.forEach(function(x){x.s.forEach(function(s,j){if(!s.name)s.name='Server '+(j+1)})});return g}
/* Unduh video: link dari post.download dipindah ke samping Server (tombol Unduh -> pilih lewat mana). Bagian "Unduh" di bawah tidak ditampilkan lagi bila post punya video. */
/* Post dari posts.json: unduhan tetap di bagian "Unduh" di bawah. Halaman lain (mis. channel.json): di samping Server. */
var VDL=!/\/posts\.json/.test(MODE.data);
function vdlMenu(p){if(!VDL)return '';var L=[];dlist(p).forEach(function(g){g.links.forEach(function(l){L.push({url:l.url,name:l.name,title:g.title})})});
 if(!L.length)return '';
 var tut=/\/g\/tutorial\/?$/i.test(location.pathname)?'':'<a class="vdl-a vdl-tut" href="/g/tutorial" target="_blank" rel="noopener">Tutorial download</a>';
 return '<details class="vdl"><summary aria-label="Unduh video" title="Unduh">'+DLICO+'<span>Download</span></summary><div class="vdl-m"><span class="vdl-h">Unduh lewat</span>'+
 L.map(function(q){return dlA({url:q.url,name:q.name},'vdl-a',q.title||q.name)}).join('')+tut+'</div></details>'}
function srvOpts(x){return x.s.map(function(s,j){return '<option value="'+j+'">'+esc(s.name)+'</option>'}).join('')}
/* Thumbnail dulu: video baru dimuat setelah thumbnail diklik. Gambar = poster/thumbnail grup video, lalu poster/gambar post,
   lalu (khusus embed YouTube) thumbnail YouTube otomatis. */
var VP=null;
function vposter(p,x){var u=(x&&x.poster)||p.poster||p.imageFull||p.image||'';
 if(!u){var m=String((x&&x.s&&x.s[0]&&x.s[0].url)||'').match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/);if(m)u='https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg'}
 return u}
function vfacade(u){return '<button type="button" class="vposter" aria-label="Putar video">'+(u?'<img src="'+esc(u)+'" alt="">':'')+'<span class="vplay"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></button>'}
/* file video langsung (mp4/webm/ogv/m4v/mov), baik lokal (/videos/a.mp4) maupun https, diputar dengan <video>; selain itu memakai iframe embed */
function vfile(u){return /\.(mp4|webm|ogv|m4v|mov)(\?|#|$)/i.test(u)}
function vloc(u){if(u.charAt(0)!=='/')return u;try{return encodeURI(decodeURI(u))}catch(e){return u}}
function vplayer(u){return vfile(u)?'<video src="'+esc(vloc(u))+'" controls autoplay playsinline preload="metadata"></video>'
  :'<iframe src="'+esc(vsrc(u))+'" sandbox="allow-scripts allow-same-origin allow-forms allow-presentation" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen scrolling="no" frameborder="0"></iframe>'}
function vsrc(u){return /youtube(?:-nocookie)?\.com\/embed\//.test(u)&&!/[?&]autoplay=/.test(u)?u+(u.indexOf('?')>-1?'&':'?')+'autoplay=1':u}
var VCSS='<style>.vposter{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:#000;cursor:pointer}.vposter img{width:100%;height:100%;object-fit:cover;display:block}'+
 '.vplay{position:absolute;left:50%;top:50%;width:68px;height:48px;margin:-24px 0 0 -34px;border-radius:12px;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;transition:background .15s}'+
 '.vplay svg{width:30px;height:30px;fill:#fff}.vposter:hover .vplay,.vposter:focus-visible .vplay{background:var(--link)}</style>';
function videos(p){var g=vlist(p);if(!g.length)return '';VG=g;VP=p;
 var vt=String([p.videoTitle,p.videostitle,p.videosTitle].filter(function(x){return x!=null&&String(x).trim()})[0]||'').trim()||'Streaming';
 return '<div class="sec"><div class="sec-h">'+esc(vt)+'</div><div class="sec-b"><div class="vplayer" id="vplayer">'+
  /* lebih dari 6 video: pilih lewat daftar turun seperti Server, tombol-tombolnya disembunyikan */
  (g.length>6?'<div class="vsrv"><label class="vsw">Video <select class="vpick" aria-label="Pilih video" style="max-width:min(420px,70vw)">'+g.map(function(x,i){return '<option value="'+i+'">'+esc(x.title)+'</option>'}).join('')+'</select></label></div>':'')+
  (g.length>1?'<div class="vtabs"'+(g.length>6?' style="display:none"':'')+'>'+g.map(function(x,i){return '<button type="button"'+(i?'':' class="on"')+' data-g="'+i+'">'+esc(x.title)+'</button>'}).join('')+'</div>':'')+
  (function(h){return h?'<div class="vsrv">'+h+'</div>':''})((g.some(function(x){return x.s.length>1})?'<label class="vsw"'+(g[0].s.length>1?'':' hidden')+'>Server <select class="vsel" aria-label="Pilih server">'+srvOpts(g[0])+'</select></label>':'')+vdlMenu(p))+
  VCSS+'<div class="video">'+vfacade(vposter(p,g[0]))+'</div></div></div></div>'}
/* Pemutar audio: post.audio=[{title,url}], post.audioTitle = judul bagian (bawaan "Musik") */
function alist(p){return (Array.isArray(p.audio)?p.audio:[]).map(function(a){
 if(!a||typeof a!=='object')return null;
 var u=String(a.url||'');if(!/^(https?:\/\/|\/(?!\/))/.test(u))return null;
 try{u=encodeURI(decodeURI(u))}catch(e){}
 return {title:String(a.title||'Track'),url:u}}).filter(Boolean)}
function audios(p){var a=alist(p);if(!a.length)return '';
 var t=String(p.audioTitle||'').trim()||'Musik';
 return '<div class="sec"><div class="sec-h">'+esc(t)+'</div><div class="sec-b"><div class="aud" id="aud">'+
  '<div class="aud-now" id="aud-now"></div><audio id="aud-el" controls preload="none"></audio>'+
  '<ol class="aud-list">'+a.map(function(x,i){return '<li><button type="button" data-i="'+i+'" data-u="'+esc(x.url)+'">'+esc(x.title)+'</button></li>'}).join('')+'</ol></div></div></div>'}
function bindAudios(){var w=document.getElementById('aud');if(!w)return;
 if(!document.getElementById('aud-css')){var st=document.createElement('style');st.id='aud-css';
  st.textContent='.aud-now{margin-bottom:8px;font-weight:600;color:var(--head);overflow-wrap:anywhere}'+
   '.aud audio{display:block;width:100%;margin-bottom:10px}'+
   '.aud-list{list-style:none;margin:0;padding:0;max-height:360px;overflow-y:auto;border:1px solid var(--line);border-radius:10px}'+
   '.aud-list li+li{border-top:1px solid var(--line)}'+
   '.aud-list button{display:block;width:100%;padding:10px 12px;border:0;background:none;color:var(--head);font:inherit;font-size:14px;text-align:left;cursor:pointer;overflow-wrap:anywhere}'+
   '.aud-list button:hover{background:var(--card)}'+
   '.aud-list button.on{background:var(--card);color:var(--link);font-weight:600}';
  document.head.appendChild(st)}
 var el=document.getElementById('aud-el'),now=document.getElementById('aud-now'),bs=w.querySelectorAll('.aud-list button'),cur=0;
 if(!el||!bs.length)return;
 function mark(i){cur=i;[].forEach.call(bs,function(b,k){b.classList.toggle('on',k===i)});now.textContent=bs[i].textContent}
 function play(i){if(i<0||i>=bs.length)return;mark(i);el.src=bs[i].getAttribute('data-u');var r=el.play();if(r&&r.catch)r.catch(function(){})}
 w.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.aud-list button');if(b)play(+b.getAttribute('data-i'))});
 el.addEventListener('ended',function(){play(cur+1)});
 el.addEventListener('error',function(){if(el.getAttribute('src'))now.textContent=bs[cur].textContent+' (gagal dimuat)'});
 el.src=bs[0].getAttribute('data-u');mark(0)}
function dnorm(d0){var d=Array.isArray(d0)?d0:(d0?[d0]:[]);
 return d.filter(Boolean).map(function(g){
  var links=(Array.isArray(g.links)?g.links:[]).map(function(l){l=l||{};return {name:String(l.name||l.title||'Download'),url:String(l.url||'')}}).filter(function(l){return /^(https?:\/\/|\/(?!\/))/.test(l.url)});
  return {title:g.title?String(g.title):'',links:links}}).filter(function(g){return g.links.length})}
function dlist(p){return dnorm(p.download)}
function dlA(l,cls,ttl){var ext=/^https?:/.test(l.url);
 return '<a class="'+cls+'" href="'+esc(l.url)+'"'+(ttl?' title="'+esc(ttl)+'"':'')+(ext?' target="_blank" rel="noopener nofollow"':' download')+'>'+esc(l.name)+'</a>'}
function dlHtml(g){if(!g.length)return '';
 return '<div class="sec"><div class="sec-h">Unduh</div><div class="sec-b">'+(/\/g\/tutorial\/?$/i.test(location.pathname)?'':'<a class="dl-tut" href="/g/tutorial" target="_blank" rel="noopener">Tutorial download</a>')+g.map(function(x){
  return '<div class="dl-card">'+(x.title?'<div class="dl-t">'+esc(x.title)+'</div>':'')+'<div class="dl-links">'+
   x.links.map(function(l){return dlA(l,'dl-btn')}).join('')+'</div></div>'}).join('')+'</div></div>'}
function downloads(p){return dlHtml(dlist(p))}
/* Unduhan per chapter per bahasa: chapters[i].download = {"Indonesia":[{title,links:[{name,url}]}], "English":[...]}.
   Bentuk lain yang diterima: array biasa (berlaku untuk semua bahasa) atau satu objek {title,links}. */
function chDlMap(c){var d=c&&c.download;if(!d)return null;
 if(Array.isArray(d))return {'':d};
 if(typeof d==='object'&&(d.links||d.title))return {'':[d]};
 return typeof d==='object'?d:null}
/* Satu ikon unduh per chapter; diklik muncul pilihan bahasa. Bila satu bahasa punya beberapa link (mirror/part), semuanya dikelompokkan di bawah nama bahasanya. */
var DLICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
function chDlMenu(c){var m=chDlMap(c);if(!m)return '';
 var h=Object.keys(m).map(function(k){var a=[];
  dnorm(m[k]).forEach(function(g){g.links.forEach(function(l){a.push({url:l.url,name:l.name,title:g.title})})});
  if(!a.length)return '';
  if(k&&a.length===1)return dlA({url:a[0].url,name:k},'chdl-a',a[0].title||a[0].name);
  return '<div class="chdl-g">'+(k?'<span class="chdl-l">'+esc(k)+'</span>':'')+a.map(function(l){return dlA(l,'chdl-a',l.title)}).join('')+'</div>'}).join('');
 return h?'<details class="chdl"><summary aria-label="Unduh chapter" title="Unduh">'+DLICO+'</summary><div class="chdl-m"><span class="chdl-h">Pilih bahasa</span>'+h+'</div></details>':''}
function chHasDl(p){var n=chCur(p);return !!(n&&chDlMenu(chList(p)[n-1]))}
/* hanya satu menu terbuka; menutup saat klik di luar, memilih link, atau tekan Escape */
function chDlClose(keep){[].forEach.call(document.querySelectorAll('details.chdl[open],details.vdl[open],details.chpk[open]'),function(d){if(d!==keep)d.removeAttribute('open')})}
document.addEventListener('click',function(e){var t=e.target,d=t.closest&&t.closest('details.chdl,details.vdl,details.chpk');chDlClose(d&&!t.closest('a')?d:null)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')chDlClose(null)});
/* Tombol "Salin" di pojok kanan atas tiap kotak kode (seperti GitHub) */
function bindCode(){
 var bs=document.querySelectorAll('.entry pre');
 [].forEach.call(bs,function(pre){
  if(pre.parentNode.classList.contains('cb'))return;
  var w=document.createElement('div');w.className='cb';pre.parentNode.insertBefore(w,pre);w.appendChild(pre);
  var b=document.createElement('button');b.type='button';b.className='cb-btn';b.setAttribute('aria-label','Salin kode');
  b.innerHTML='<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg><span>Salin</span>';
  w.appendChild(b);
  var tm;
  b.onclick=function(){
   var t=pre.textContent.replace(/\n$/,'');
   var done=function(ok){var sp=b.querySelector('span');sp.textContent=ok?'Tersalin!':'Gagal';b.classList.toggle('ok',ok);clearTimeout(tm);tm=setTimeout(function(){sp.textContent='Salin';b.classList.remove('ok')},1600)};
   var fb=function(){try{var x=document.createElement('textarea');x.value=t;x.setAttribute('readonly','');x.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(x);x.select();var r=document.execCommand('copy');document.body.removeChild(x);done(r)}catch(e){done(false)}};
   if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true)},fb);else fb();
  };
 });
}
function bindVideos(){var vp=document.getElementById('vplayer');if(!vp)return;
 var box=vp.querySelector('.video'),bs=vp.querySelectorAll('.vtabs button'),lab=vp.querySelector('.vsw'),sel=vp.querySelector('.vsel'),cg=0,ci=0,on=false;
 function cur(){return VG[cg].s[ci]||VG[cg].s[0]}
 function frame(){return box.querySelector('iframe')}
 function play(){on=true;box.innerHTML=vplayer(cur().url)}
 function pick(i){cg=i;ci=0;if(!sel)return;sel.innerHTML=srvOpts(VG[i]);lab.hidden=VG[i].s.length<2}
 box.onclick=function(e){if(!on&&e.target.closest&&e.target.closest('.vposter'))play()};
 [].forEach.call(bs,function(b){b.onclick=function(){var i=+b.getAttribute('data-g');[].forEach.call(bs,function(x){x.className=''});b.className='on';pick(i);
  if(on)play();else box.innerHTML=vfacade(vposter(VP,VG[i]))}});
 if(sel)sel.onchange=function(){ci=+sel.value;if(on)play()}}
/* Galeri / halaman komik. "gallery" boleh berupa daftar biasa  ["/a.webp","/b.webp"]
   atau dibagi per bahasa:  {"Indonesia":["/id-1.webp",...],"English":["/en-1.webp",...]}
   Bila lebih dari satu bahasa, muncul tombol pilihan bahasa di atas gambar (pilihan diingat di browser). */
/* Satu komik = satu post, chapter ada di dalamnya:
   "chapters":[{"title":"Chapter 1","date":"2026-11-28","gallery":[...atau {"Indonesia":[...],"English":[...]}]}, ...]
   Daftar chapter tampil di halaman komik; chapter dibuka lewat  /k/slug?ch=1  */
/* Penggabungan bahasa: chapter yang sama tapi ditulis terpisah per bahasa digabung jadi satu.
   Bahasa dibaca dari "lang"/"language" atau akhiran judul, mis. "Chapter 1 (English)" / "Chapter 1 [JP]". */
var LANGS={'indonesia':'Indonesia','bahasa indonesia':'Indonesia','indo':'Indonesia','id':'Indonesia','english':'English','inggris':'English','eng':'English','en':'English','japanese':'Japanese','jepang':'Japanese','japan':'Japanese','jp':'Japanese','ja':'Japanese','raw':'Japanese','日本語':'Japanese'};
var LORD=['Indonesia','English','Japanese'];
function lname(x){var t=String(x||'').trim();return LANGS[t.toLowerCase()]||t}
function lsort(o){var r={};Object.keys(o).sort(function(a,b){var i=LORD.indexOf(a),j=LORD.indexOf(b);return (i<0?9:i)-(j<0?9:j)}).forEach(function(k){r[k]=o[k]});return r}
function isMap(v){return !!v&&typeof v==='object'&&!Array.isArray(v)&&!v.links&&!v.title}
function chList(p){if(!Array.isArray(p.chapters))return [];var out=[],by={};
 p.chapters.forEach(function(c){if(!c||typeof c!=='object')return;
  var title=String(c.title||''),lang=c.lang||c.language||'',m=title.match(/^(.*?)\s*(?:[\(\[]([^\)\]]+)[\)\]]|[-–|]\s*([^-–|]+))\s*$/);
  if(m&&LANGS[String(m[2]||m[3]).trim().toLowerCase()]){title=m[1];lang=lang||m[2]||m[3]}
  lang=lname(lang);
  var key=title.trim().toLowerCase(),t=key&&by[key];
  /* hanya digabung bila bahasanya jelas, supaya chapter berjudul sama tidak tercampur */
  if(!t||!(lang||isMap(c.gallery))||!t.tagged){t={title:title,date:c.date,gallery:{},download:{},tagged:!!(lang||isMap(c.gallery))};out.push(t);if(key&&t.tagged)by[key]=t}
  [['gallery',c.gallery],['download',c.download]].forEach(function(f){var v=f[1],to=t[f[0]];if(!v)return;
   if(isMap(v))Object.keys(v).forEach(function(k){to[lname(k)]=v[k]});else to[lang]=v});
  if(c.date&&(!t.date||c.date>t.date))t.date=c.date});
 return out.map(function(t){return {title:t.title,date:t.date,gallery:lsort(t.gallery),download:Object.keys(t.download).length?lsort(t.download):null}})}
function chCur(p){var L=chList(p);if(!L.length)return 0;var n=parseInt(new URLSearchParams(location.search).get('ch'),10);return n>=1&&n<=L.length?n:0}
function pgal(p){var L=chList(p);if(!L.length)return p.gallery;var n=chCur(p);return n?L[n-1].gallery:null}
var CHCSS='<style>.cht{margin:22px 0 10px;font-size:18px;color:var(--head)}.is-comic .cht,.is-comic .chnav,.is-comic .chl{max-width:820px;margin-left:auto;margin-right:auto}'+
 '.chl{display:flex;flex-direction:column;gap:8px}'+
 '.chi{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card)}.chi:hover{border-color:var(--link)}'+
 '.chm{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;color:var(--head);text-decoration:none}.chm small{opacity:.65;font-size:12px}'+
 '.chdl{position:relative;flex:none}.chdl summary{list-style:none;cursor:pointer;width:38px;height:38px;display:grid;place-items:center;border:1px solid var(--line);border-radius:50%;color:var(--link)}.chdl summary::-webkit-details-marker{display:none}'+
 '.chdl summary:hover,.chdl[open] summary{border-color:var(--link)}.chdl summary svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
 '.chdl-m{position:absolute;right:0;top:calc(100% + 6px);z-index:30;min-width:190px;max-width:min(280px,80vw);max-height:320px;overflow:auto;padding:6px;border:1px solid var(--line);border-radius:10px;background:var(--card);box-shadow:0 8px 24px rgba(0,0,0,.25)}'+
 '.chdl-h,.chdl-l{display:block;padding:6px 10px;font-size:12px;opacity:.65}.chdl-g{border-top:1px solid var(--line)}.chdl-m a.chdl-a{display:block;padding:9px 10px;border-radius:7px;color:var(--head);font-size:14px;text-decoration:none;overflow-wrap:anywhere}.chdl-m a.chdl-a:hover{background:var(--bg);color:var(--link)}'+
 '.chh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:22px 0 10px}.chh .cht{margin:0;min-width:0}.is-comic .chh{max-width:820px;margin-left:auto;margin-right:auto}'+
 '.chnav{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:10px 0}.chnav select{flex:1;min-width:0;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--head);font:inherit;font-size:14px}'+
 '.chb{padding:8px 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--link);text-decoration:none;font-size:13px;white-space:nowrap}.chb.off{opacity:.4;pointer-events:none}</style>';
/* Riwayat baca (untuk "Lanjut baca" di /profile): disimpan di browser, maks. 20 komik, satu entri per komik (chapter terakhir) */
function recRead(p,n){try{var K='apf_reading',a=JSON.parse(localStorage.getItem(K)||'[]'),s=String(p.slug||'').toLowerCase(),c=chList(p)[n-1]||{};
 if(!Array.isArray(a))a=[];if(!s)return;
 a=a.filter(function(x){return x&&x.k!==s});
 a.unshift({k:s,n:String(p.title||s),c:n,ct:String(c.title||('Chapter '+n)),im:/^(https?:\/\/|\/(?!\/))/.test(p.image||'')?p.image:'',t:Date.now()});
 localStorage.setItem(K,JSON.stringify(a.slice(0,20)))}catch(e){}}
function chName(c,i){return esc(c.title||('Chapter '+(i+1)))}
function chapList(p){var L=chList(p),b=esc(location.pathname);
 return CHCSS+'<h2 class="cht">Daftar Chapter ('+L.length+')</h2><div class="chl">'+L.map(function(c,i){
  var u=b+'?ch='+(i+1);
  return '<div class="chi"><div style="flex:1;min-width:0;display:flex;flex-direction:column"><a class="chm" href="'+u+'"><b>'+chName(c,i)+'</b>'+(c.date?'<small>'+esc(c.date)+'</small>':'')+'</a>'+'</div>'+chDlMenu(c)+'</div>'}).join('')+'</div>'}
function chnav(p,n){var L=chList(p),b=esc(location.pathname);
 return '<div class="chnav">'+(n>1?'<a class="chb" href="'+b+'?ch='+(n-1)+'">\u2039 Sebelumnya</a>':'<span class="chb off">\u2039 Sebelumnya</span>')+
  '<select class="chs" aria-label="Pilih chapter"><option value="'+b+'">Daftar chapter</option>'+L.map(function(c,i){return '<option value="'+b+'?ch='+(i+1)+'"'+(i+1===n?' selected':'')+'>'+chName(c,i)+'</option>'}).join('')+'</select>'+
  (n<L.length?'<a class="chb" href="'+b+'?ch='+(n+1)+'">Berikutnya \u203A</a>':'<span class="chb off">Berikutnya \u203A</span>')+'</div>'}
function gnorm(a){return (Array.isArray(a)?a:[]).map(function(g){
 var o=typeof g==='string'?{url:g}:(g||{});return {url:String(o.url||''),cap:o.caption?String(o.caption):''}}).filter(function(g){return /^(https?:\/\/|\/(?!\/))/.test(g.url)})}
function gsets(p){var g=pgal(p);
 if(g&&typeof g==='object'&&!Array.isArray(g))return Object.keys(g).map(function(k){return {name:k,list:gnorm(g[k])}}).filter(function(x){return x.list.length});
 var l=gnorm(g);return l.length?[{name:'',list:l}]:[]}
function glist(p){var s=gsets(p);return s.length?s[0].list:[]}
var GLK='apf-lang';
function gpick(sets){var v='',q=new URLSearchParams(location.search).get('lang');try{v=String(q||localStorage.getItem(GLK)||'')}catch(e){v=String(q||'')}v=lname(v).toLowerCase();
 for(var i=0;i<sets.length;i++)if(sets[i].name.toLowerCase()===v)return i;return 0}
function galItems(g){return g.map(function(x,i){return '<a class="gal-i" href="'+esc(x.url)+'" data-i="'+i+'"><img src="'+esc(x.url)+'" alt="'+esc(x.cap)+'" loading="lazy"></a>'}).join('')}
function gallery(p){var L=chList(p);if(!L.length)return galHtml(p);
 var n=chCur(p);if(!n)return chapList(p);
 var g=galHtml(p),nv=chnav(p,n);
 return CHCSS+'<div class="chh"><h2 class="cht">'+chName(L[n-1],n-1)+'</h2>'+chDlMenu(L[n-1])+'</div>'+nv+(g||'<div class="empty">Halaman chapter ini belum tersedia.</div>')+nv}
function galHtml(p){var s=gsets(p);if(!s.length)return '';var k=gpick(s);
 var sw=s.length>1?'<style>.glang{display:flex;justify-content:center;margin:16px 0 8px}.is-comic .glang{max-width:820px;margin:14px auto 4px}'+
  '.glang select{padding:8px 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--head);font:inherit;font-size:13px;cursor:pointer}</style>'+
  '<div class="glang"><select id="glang" aria-label="Pilih bahasa">'+s.map(function(x,i){return '<option value="'+i+'"'+(i===k?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')+'</select></div>':'';
 return sw+'<div class="gal" id="gal">'+galItems(s[k].list)+'</div>'}
function bindGallery(p){[].forEach.call(document.querySelectorAll('.chs'),function(x){x.onchange=function(){location.href=x.value}});
 var sets=gsets(p),el=document.getElementById('gal');if(!el||!sets.length)return;
 var k=gpick(sets),g=sets[k].list,lb=null,i=0,im,cp;
 var uq=new URLSearchParams(location.search);
 function dropQ(){if(!uq.has('lang'))return;uq.delete('lang');try{history.replaceState(null,'',location.pathname+'?'+uq.toString()+location.hash)}catch(x){}}
 if(uq.has('lang')){try{localStorage.setItem(GLK,sets[k].name)}catch(x){}}
 function show(n){i=(n+g.length)%g.length;im.src=g[i].url;cp.textContent=(g[i].cap?g[i].cap+'  ':'')+(g.length>1?'('+(i+1)+'/'+g.length+')':'')}
 function close(){if(lb){lb.hidden=true;document.documentElement.style.overflow=''}}
 function open(n){
  if(!lb){lb=document.createElement('div');lb.className='lb'+(g.length<2?' one':'');
   lb.innerHTML='<button type="button" class="lb-x" aria-label="Tutup">\u2715</button><button type="button" class="lb-p" aria-label="Sebelumnya">\u2039</button><img alt=""><button type="button" class="lb-n" aria-label="Berikutnya">\u203A</button><div class="lb-c"></div>';
   document.body.appendChild(lb);im=lb.querySelector('img');cp=lb.querySelector('.lb-c');
   lb.addEventListener('click',function(e){var c=e.target.className;
    if(c==='lb-x'||e.target===lb)close();else if(c==='lb-p')show(i-1);else if(c==='lb-n')show(i+1)})}
  lb.hidden=false;show(n);document.documentElement.style.overflow='hidden'}
 function wire(){[].forEach.call(el.querySelectorAll('.gal-i'),function(a){a.onclick=function(e){e.preventDefault();open(+a.getAttribute('data-i'))}})}
 wire();
 var gl=document.getElementById('glang');
 if(gl)gl.onchange=function(){
  var n=+gl.value;if(!sets[n]||n===k)return;
  k=n;g=sets[n].list;dropQ();try{localStorage.setItem(GLK,sets[n].name)}catch(x){}
  el.innerHTML=galItems(g);
  if(lb){if(lb.parentNode)lb.parentNode.removeChild(lb);lb=null;document.documentElement.style.overflow=''}
  wire()};
 document.addEventListener('keydown',function(e){if(!lb||lb.hidden)return;
  if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)})}
function related(cur,side){
 var CW=(window.APF_CONFIG&&window.APF_CONFIG.relatedWeights)||{};
 var W={artist:5,label:3,category:3,genre:1,other:0.5};Object.keys(CW).forEach(function(k){if(typeof CW[k]==='number')W[k]=CW[k]});
 var lc=function(x){return String(x).toLowerCase()},has=function(a,v){return (a||[]).some(function(x){return lc(x)===lc(v)})};
 var labs=function(p){return p.hasLabels?p.labels:[]};
 function score(p){var s=0,why='';
  (cur.tags.artist||[]).forEach(function(a){if(has(p.tags.artist,a)){s+=W.artist;why=why||'Artist yang sama'}});
  labs(cur).forEach(function(l){if(has(labs(p),l)){s+=W.label;why=why||'Label yang sama'}});
  (cur.tags.category||[]).forEach(function(v){if(has(p.tags.category,v)){s+=W.category;why=why||'Kategori yang sama'}});
  (cur.tags.genre||[]).forEach(function(v){if(has(p.tags.genre,v)){s+=W.genre;why=why||'Genre yang sama'}});
  Object.keys(cur.tags).forEach(function(k){if(k==='artist'||k==='genre'||k==='category')return;
   cur.tags[k].forEach(function(v){if(has(p.tags[k],v)){s+=W.other;why=why||gname(k)+' yang sama'}})});
  return {p:p,s:s,why:why}}
 var all=P.filter(function(p){return p!==cur&&p.slug!==cur.slug}).map(score);
 if(side){var vv=all.filter(function(x){return postType(x.p)==='video'&&vlist(x.p).length});if(vv.length)all=vv}
 all.sort(function(a,b){return b.s-a.s||(a.p.date<b.p.date?1:a.p.date>b.p.date?-1:0)});
 if(side)return sideList(cur,all);
 var N=side?10:6,pick=all.filter(function(x){return x.s>0}).slice(0,N);
 if(pick.length<(side?N:4))all.filter(function(x){return x.s<=0}).slice(0,N-pick.length).forEach(function(x){x.why='Terbaru';pick.push(x)});
 if(!pick.length)return '';
 return '<section class="rec"><div class="title"><h2>Rekomendasi untuk Anda</h2><i></i></div><div class="rec-grid">'+pick.map(function(x){
  return '<div class="rec-i">'+thumb(x.p)+'<h3><a href="'+MODE.base+encodeURIComponent(x.p.slug)+'">'+esc(x.p.title)+'</a></h3><div class="rec-m">'+(x.why?'<span>'+esc(x.why)+'</span>':'')+'<span>'+fmt(x.p.date)+'</span></div></div>'}).join('')+'</div></section>'}
/* "Video lainnya" dipisah per channel: channel video yang sedang ditonton paling atas, lalu channel lain.
   Video tanpa tag vtubers/youtubers dikumpulkan di "Video lain". `all` sudah urut: paling mirip, lalu terbaru. */
function sideList(cur,all){
 var mine={},G={},order=[];
 chAll(cur).forEach(function(c){mine[chKey(c.v)]=c.v});
 function add(key,name,p,own){var g=G[key];if(!g){g=G[key]={name:name,own:own,v:[],date:''};order.push(g)}g.v.push(p);if(String(p.date)>g.date)g.date=String(p.date)}
 all.forEach(function(x){var cs=chAll(x.p),c=cs.filter(function(c){return mine[chKey(c.v)]})[0];
  if(c)add(chKey(c.v),mine[chKey(c.v)],x.p,true);
  else if(cs.length)add(chKey(cs[0].v),cs[0].v,x.p,false);
  else add('','Video lain',x.p,!Object.keys(mine).length&&x.s>0)});
 order.sort(function(a,b){return (b.own-a.own)||((a.name==='Video lain')-(b.name==='Video lain'))||(a.date<b.date?1:a.date>b.date?-1:0)});
 if(!order.length)return '';
 return '<section class="yt-rec">'+order.slice(0,5).map(function(g){
  return '<h2>'+esc(g.name)+'</h2>'+g.v.slice(0,g.own?8:3).map(function(p){
   return '<a class="yt-i" href="'+MODE.base+encodeURIComponent(p.slug)+'">'+thumb(p,true)+'<span class="yt-tx"><b>'+esc(p.title)+'</b><small>'+esc(chWho(p).n)+'</small><small>'+fmt(p.date)+'</small></span></a>'}).join('')}).join('')+'</section>'}
/* Nama & foto di halaman video = channel VTuber/YouTuber (tag vtubers / youtubers), bukan Admin.
   Bila ada beberapa channel (kolaborasi) digabung seperti YouTube: foto bertumpuk + nama digabung, klik untuk memilih channel yang dikunjungi.
   Tanpa tag itu memakai penulis. */
function chKey(s){return String(s).toLowerCase().replace(/[【\[\(「『][^】\]\)」』]*[】\]\)」』]/g,' ').replace(/[^\p{L}\p{N}]+/gu,'')||String(s).toLowerCase()}
function chAll(p){var r=[],seen={};Object.keys(p.tags||{}).forEach(function(k){if(!/^(vtubers?|youtubers?)$/i.test(k))return;
 [].concat(p.tags[k]||[]).forEach(function(v){v=String(v).trim();if(!v)return;var q=chKey(v);if(seen[q])return;seen[q]=1;r.push({k:k,v:v})})});return r}
/* Foto channel dibaca dari /data/tag-info.json (kunci "vtubers:nama" / "youtubers:nama", huruf kecil, field image); cadangan: APF_CONFIG.channels */
var TI=null,TIQ=null;
function tiNorm(g,v){return String(g).trim().toLowerCase().replace(/[-_]+/g,' ').replace(/\s+/g,' ')+':'+String(v).trim().toLowerCase().replace(/\s+/g,' ')}
/* cari entri tag-info.json dengan aturan yang sama seperti kartu info tag: kunci persis, alias, abaikan tanda baca (Ch. = Ch), vtubers <-> youtubers */
function tiFind(g,v){if(!TI)return null;
 var k=tiNorm(g,v),lo=function(x){return String(x).replace(/[^\p{L}\p{N}:]+/gu,'')},lk=lo(k),
  alt=/^vtubers?:/.test(k)?k.replace(/^vtubers?:/,'youtubers:'):/^youtubers?:/.test(k)?k.replace(/^youtubers?:/,'vtubers:'):'',
  ks=Object.keys(TI),pass=[function(n,e){return tiNorm2(n)===k},function(n,e){return [].concat(e.alias||[]).some(function(a){return tiNorm2(a)===k})},
  function(n,e){return lo(tiNorm2(n))===lk||[].concat(e.alias||[]).some(function(a){return lo(tiNorm2(a))===lk})},function(n,e){return alt&&tiNorm2(n)===alt}];
 for(var p=0;p<pass.length;p++)for(var q=0;q<ks.length;q++){var e=TI[ks[q]];if(e&&typeof e==='object'&&pass[p](ks[q],e))return e}
 return null}
function tiNorm2(s){s=String(s||'');var i=s.indexOf(':');if(i<1)return '';return tiNorm(s.slice(0,i),s.slice(i+1))}
function chImg(c){var C=window.APF_CONFIG||{},u='',o=tiFind(c.k,c.v);
 if(o&&typeof o.image==='string')u=o.image;
 if(!u&&C.channels&&C.channels[c.v])u=C.channels[c.v];
 return /^(https?:\/\/|\/(?!\/))/.test(u)?u:''}
function chAv1(c){var u=chImg(c);
 return u?'<img class="av" src="'+esc(u)+'" alt="" loading="lazy" data-ck="'+esc(c.k+'|'+c.v)+'">':'<span class="av" data-ck="'+esc(c.k+'|'+c.v)+'">'+esc(Array.from(c.v)[0].toUpperCase())+'</span>'}
/* setelah tag-info.json selesai dimuat, huruf awal diganti foto channel */
/* Membership: post bertag "youtube membership" / "membership" menampilkan tag membership dari tag-info.json tepat di bawah video.
   Sumber (entri channel vtubers:/youtubers:nama): field "membership": "Hana Famili" atau daftar, juga label "Membership" di "info": {"Membership":"Hana Famili"}.
   Bila channel tidak punya, dicari di entri tag "youtube membership" itu sendiri. Isi link (https://...) jadi tombol; teks jadi tag. */
function isMemb(p){var r=/^(youtube[\s_-]*)?membership$/i,a=[];Object.keys(p.tags||{}).forEach(function(k){a=a.concat(p.tags[k]||[])});
 a=a.concat(p.category||[],p.categories||[],p.labels||[]);return a.some(function(v){return r.test(String(v).trim())})}
function membItems(o){if(!o||typeof o!=='object')return [];var src=[].concat(o.membership==null?[]:o.membership);
 if(o.info&&typeof o.info==='object')Object.keys(o.info).forEach(function(n){if(/membership/i.test(n))src=src.concat(o.info[n])});
 var out=[];src.forEach(function(x){if(x==null)return;
  if(typeof x==='object'){var u=String(x.url||''),n=String(x.name||x.title||'');if(/^https?:\/\//.test(u))out.push({u:u,t:n||'Join Membership'});else if(n)out.push({t:n});return}
  x=String(x).trim();if(!x)return;out.push(/^https?:\/\/\S+$/.test(x)?{u:x,t:'Join Membership'}:{t:x})});return out}
function fillMem(){var box=document.getElementById('vmem');if(!box||!VP||!TI)return;
 var p=VP,it=[],seen={};
 var add=function(a){a.forEach(function(x){var k=(x.u||'')+'|'+x.t;if(!seen[k]){seen[k]=1;it.push(x)}})};
 chAll(p).forEach(function(c){add(membItems(tiFind(c.k,c.v)))});
 if(!it.length){Object.keys(p.tags||{}).forEach(function(k){[].concat(p.tags[k]||[]).forEach(function(v){if(/^(youtube[\s_-]*)?membership$/i.test(String(v).trim()))add(membItems(tiFind(k,v)||tiFind('category',v)||tiFind('tag',v)))})})}
 if(!it.length){box.hidden=true;box.innerHTML='';return}
 box.innerHTML='<span class="vmem-h">Membership</span>'+it.map(function(x){return x.u?'<a class="vmem-t vmem-l" href="'+esc(x.u)+'" target="_blank" rel="noopener nofollow">'+esc(x.t)+'</a>':'<span class="vmem-t">'+esc(x.t)+'</span>'}).join('');box.hidden=false}
function fillChAv(){if(!TI){if(!TIQ)TIQ=fetch('/data/tag-info.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){TI=d&&typeof d==='object'?d:{};fillChAv()}).catch(function(){TI={}});return}
 fillMem();
 [].forEach.call(document.querySelectorAll('span.av[data-ck]'),function(e){var q=e.getAttribute('data-ck').split('|'),u=chImg({k:q[0],v:q.slice(1).join('|')});
  if(u){var im=document.createElement('img');im.className='av';im.alt='';im.loading='lazy';im.src=u;im.setAttribute('data-ck',e.getAttribute('data-ck'));e.parentNode.replaceChild(im,e)}})}
/* di kartu/daftar: foto + nama channel VTuber/YouTuber (dari tag-info.json) menggantikan penulis; tanpa tag channel tetap penulis */
function chWho(p){var cs=chAll(p);if(!cs.length)return {av:avatar(p),n:String(p.author)};
 return {av:chAv1(cs[0]),n:cs.map(function(c){return c.v}).join(', ')}}
function chHead(p){var cs=chAll(p),d='<small>'+fmt(p.date)+'</small>';
 if(!cs.length)return avatar(p)+'<div class="yt-name"><b>'+esc(p.author)+'</b>'+d+'</div>';
 if(cs.length===1)return chAv1(cs[0])+'<div class="yt-name"><b><a href="'+tlink(cs[0].k,cs[0].v)+'">'+esc(cs[0].v)+'</a></b>'+d+'</div>';
 return '<details class="chpk"><summary aria-label="Pilih channel"><span class="chpk-av">'+cs.slice(0,3).map(chAv1).join('')+'</span>'+
  '<span class="yt-name"><b>'+cs.map(function(c){return esc(c.v)}).join(', ')+'</b>'+d+'</span><svg class="chpk-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>'+
  '<div class="chpk-m"><span class="vdl-h">Kunjungi channel</span>'+cs.map(function(c){return '<a class="vdl-a chpk-a" href="'+tlink(c.k,c.v)+'">'+chAv1(c)+'<span>'+esc(c.v)+'</span></a>'}).join('')+'</div></details>'}
function authorLine(p){return '<div class="meta">'+avatar(p)+'<b>'+esc(p.author)+'</b></div>'}
function chipRow(k,vals){return '<div class="tagrow"><span>'+esc(gname(k))+'</span>'+vals.map(function(v){
 return '<a class="tg '+tcls(k)+'" href="'+tlink(k,v)+'">'+esc(v)+'</a>'}).join('')+'</div>'}
function labelRow(p){
 if(!p.hasLabels)return '';
 return '<div class="tagrow"><span>Label</span>'+p.labels.map(function(l){
  return '<a class="tg tg-label" href="'+llink(l)+'">'+esc(l)+'</a>'}).join('')+'</div>'}
function artistRow(p){return p.tags.artist?chipRow('artist',p.tags.artist):''}
function bottomRows(p){var ks=[];
 if(p.tags.genre)ks.push('genre');
 Object.keys(p.tags).forEach(function(k){if(k!=='artist'&&k!=='genre'&&k!=='category')ks.push(k)});
 if(p.tags.category)ks.push('category');
 var h=labelRow(p)+artistRow(p)+ks.map(function(k){return chipRow(k,p.tags[k])}).join('');
 if(!h)return '';
 return '<div class="tagrows tagbottom">'+h+'</div>'}
function meta(p){var w=chWho(p);return '<div class="meta">'+w.av+'<b>'+esc(w.n)+'</b><span>post '+fmt(p.date)+'</span></div>'}
/* Pilihan channel di halaman VTuber / YouTuber: daftar semua channel (nilai grup tag vtubers / youtubers) beserta jumlah post.
   Gambar channel (opsional): APF_CONFIG.channels = {"Nama Channel":"/images/channel/nama.webp"}; tanpa gambar tampil huruf awal. */
function chanPicker(list,fam,cur){
 var re=fam==='v'?/^vtubers?$/:/^youtubers?$/,m={},gk='',ck='';
 P.forEach(function(p){if(isHid(p))return;
  Object.keys(p.tags||{}).forEach(function(k){var kl=lc2(k),vs=[].concat(p.tags[k]||[]);
   if(re.test(kl)){gk=gk||kl;vs.forEach(function(n){var id=lc2(n);(m[id]=m[id]||{n:String(n),c:0}).c++})}
   if(kl==='category'||kl==='file')vs.forEach(function(x){if(!ck&&re.test(lc2(x)))ck=String(x)})})});
 var arr=Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.c-a.c||a.n.localeCompare(b.n)});
 if(arr.length<2||!gk)return;
 var CI=(window.APF_CONFIG&&window.APF_CONFIG.channels)||{},
  chip=function(u,on,img,name,c){return '<a href="'+esc(u)+'"'+(on?' class="on" aria-current="page"':'')+'><i'+(img?' style="background-image:url(\''+esc(img)+'\')"':'')+'>'+(img?'':esc(name.charAt(0).toUpperCase()))+'</i>'+esc(name)+(c?' <small>'+c+'</small>':'')+'</a>'};
 var h='<style>.chsel{display:flex;gap:8px;overflow-x:auto;padding:2px 0 12px;margin:0 0 6px;scrollbar-width:thin}'+
  '.chsel a{flex:none;display:flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--head);font-size:13.5px;text-decoration:none;white-space:nowrap}'+
  '.chsel a:hover{border-color:var(--link)}.chsel a.on{border-color:var(--link);color:var(--link);font-weight:600}'+
  '.chsel i{width:26px;height:26px;border-radius:50%;background:var(--line) center/cover no-repeat;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700}.chsel small{opacity:.6}</style>';
 if(ck)h+=chip(tlink('category',ck),!cur,'','Semua',0).replace('<i>'+'S'+'</i>','<i>\u2630</i>');
 h+=arr.map(function(x){return chip(tlink(gk,x.n),!!cur&&lc2(x.n)===lc2(cur),CI[x.n]||'',x.n,x.c)}).join('');
 var el=document.createElement('nav');el.className='chsel';el.setAttribute('aria-label','Pilih channel');el.innerHTML=h;
 list.parentNode.insertBefore(el,list)}
/* halaman tag VTuber/YouTuber: daftar tampil seperti halaman channel YouTube (kartu video 16:9 dalam grid) */
var YT=false;
function ytCard(p){var u=''+MODE.base+encodeURIComponent(p.slug),hv=vlist(p).length,w=chWho(p);
 return '<article class="ytc"><a class="ytc-th" href="'+u+'" tabindex="-1" aria-hidden="true">'+thumb(p,true)+(hv?'<span class="ytc-play">\u25B6 Video</span>':'')+'</a>'+
  '<div class="ytc-tx">'+w.av+'<div><h3><a href="'+u+'">'+esc(p.title)+'</a></h3><div class="ytc-m">'+esc(w.n)+'</div><div class="ytc-m">'+fmt(p.date)+'</div></div></div></article>'}
/* jenis isi di halaman channel: 'video' (video/livestream) atau 'post' (tulisan komunitas), dibaca dari grup tag Category */
function ytKind(p){var g=String((window.APF_CONFIG&&window.APF_CONFIG.typeGroup)||'category').toLowerCase(),
 c=[].concat((p.tags&&p.tags[g])||[]).map(function(x){return String(x).toLowerCase().trim()}),
 v=c.some(function(x){return /^(video|live|stream|streaming|livestream|live stream)$/.test(x)});
 if(v)return 'video';if(c.indexOf('post')>-1)return 'post';return vlist(p).length?'video':'post'}
/* kartu "Post" ala tab Postingan/Komunitas YouTube: avatar + nama + tanggal, teks, gambar lebar di bawahnya */
function ytPost(p){var u=''+MODE.base+encodeURIComponent(p.slug),tx=String(p.excerpt||'').trim(),w=chWho(p);
 return '<article class="ytp" data-slug="'+esc(p.slug)+'"><div class="ytp-h">'+w.av+'<div><b>'+esc(w.n)+'</b><small>'+fmt(p.date)+'</small></div></div>'+
  '<h3 class="ytp-t"><a href="'+u+'">'+esc(p.title)+'</a></h3>'+(tx&&tx!==String(p.title).trim()?'<p class="ytp-p">'+esc(tx)+'</p>':'')+
  (p.image?'<a class="ytp-i" href="'+u+'"><img src="'+esc(p.image)+'" alt="" loading="lazy"></a>':'')+
  '<div class="ytp-f"><button type="button" class="ytp-cm" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L3 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>'+(p.comments||0)+'</span> Komentar</button><a class="ytp-open" href="'+u+'">Buka postingan</a></div></article>'}
fillChAv();
function card(p){
 if(YT)return ytKind(p)==='post'?ytPost(p):ytCard(p);
 var ns=MODE.comic&&[p.type].concat(p.labels||[],Object.keys(p.tags||{}).reduce(function(s,k){return s.concat(p.tags[k])},[])).some(function(x){return /^(nsfw|r-?18|18\+)$/i.test(String(x||'').trim())});
 return '<article class="post"><div>'+(p.sponsored?'<div class="tag">Sponsored</div>':meta(p))+
 (MODE.comic?'<h3 class="mt" role="button" tabindex="0"><span class="mt-x">'+esc(p.title)+'</span></h3>':'<h3><a href="'+MODE.base+encodeURIComponent(p.slug)+'">'+esc(p.title)+'</a></h3>')+(p.excerpt?'<p>'+esc(p.excerpt)+'</p>':'')+
 '<a class="more" href="'+MODE.base+encodeURIComponent(p.slug)+'">Read more</a>'+'</div>'+(ns?thumb(p).replace(/(class="thumb[^"]*">)/,'$1<span class="mg-nsfw mg-nb">NSFW</span>'):thumb(p))+'</article>'}

var L={},Lk={};P.forEach(function(p){p.labels.forEach(function(l){var k=String(l).toLowerCase();if(!Lk[k]){Lk[k]=1;L[l]=1}})});
if($('pop')){
 var pop=P.slice().sort(function(a,b){return b.comments-a.comments}).slice(0,3);
 $('pop').innerHTML=pop.map(function(p){return '<a href="'+MODE.base+encodeURIComponent(p.slug)+'">'+esc(p.title)+'</a>'}).join('');
}
if($('labels')){
 $('labels').innerHTML=Object.keys(L).map(function(l){return '<a href="'+llink(l)+'">'+esc(l)+'</a>'}).join('');
}

var qs0=new URLSearchParams(location.search),cur=labelFromUrl(),curTag=String(tagFromUrl()).toLowerCase(),curPost=null;
var lc2=function(x){return String(x).toLowerCase()};
/* jenis post: 'video' (khusus YouTuber/VTuber & hanya bila post punya video) / 'comic' bila ada category/tag/label yang cocok dengan config.postTypes, selain itu '' */
function postType(p){if(MODE.comic)return 'comic';if(MODE.anime)return videos(p).length?'video':'';var T=(window.APF_CONFIG&&window.APF_CONFIG.postTypes)||{},v=[];
 Object.keys(p.tags||{}).forEach(function(k){v.push(k);v=v.concat(p.tags[k])}); /* nama grup tag (mis. vtubers) juga ikut dicocokkan */
 v=v.concat(p.labels||[]).map(lc2);
 var hit=function(a){return (a||[]).some(function(x){return v.indexOf(lc2(x))>-1})};
 return hit(T.comic)?'comic':(hit(T.video)&&!/\/posts\.json/.test(MODE.data)?'video':'')}
var AR={},ARk={};P.forEach(function(p){(p.tags.artist||[]).forEach(function(a){var k=lc2(a),c=ARk[k]||(ARk[k]=a);AR[c]=(AR[c]||0)+1})});
var auto=Object.keys(AR).length?Object.keys(AR).sort(function(a,b){return AR[b]-AR[a]||a.localeCompare(b)}).map(function(a){return {name:a,artist:a}}):Object.keys(L).map(function(l){return {name:l}});
/* satu topik: {"name":"Maplestar","artist":"Maplestar"} -> /?tag=artist:Maplestar
   juga boleh genre/category/language/...; {"name":"x","label":"x"} -> /?label=x; {"name":"x","url":"..."} -> url bebas */
function topicOf(t){
 if(t.url)return {u:t.url};
 var ks=Object.keys(t).filter(function(k){k=lc2(k);return k!=='name'&&k!=='url'&&k!=='label'});
 if(ks.length){var k=ks[0],g=lc2(k),v=String(t[k]==null||t[k]===''?t.name:t[k]);
  if(g==='tag'&&v.indexOf(':')>0){g=lc2(v.slice(0,v.indexOf(':')));v=v.slice(v.indexOf(':')+1)}
  if(g==='file')g='category';
  return {u:tlink(g,v),g:g,v:v}}
 var l=t.label||t.name;return {u:llink(l),l:l}}
/* tombol menu di header (Art, Animation, dst): hanya ditandai saat halaman kategori/tag-nya sendiri yang dibuka, bukan saat membaca artikel */
var markNav=function(){var ct=curTag.replace(/^file:/,'category:');[].forEach.call(document.querySelectorAll('nav a'),function(a){
 var m=(a.getAttribute('href')||'').match(/^\/([^\/]+)\/(.+)$/),on=false;
 if(m){var g,v;try{g=lc2(decodeURIComponent(m[1]));v=lc2(decodeURIComponent(m[2]))}catch(e){g=lc2(m[1]);v=lc2(m[2])}
  on=ct===g+':'+v}
 var hr=a.getAttribute('href')||'';if(hr.indexOf('/manga')===0){var ty=(hr.match(/[?&]type=([a-z]+)/)||[])[1]||'',cy=String(new URLSearchParams(location.search).get('type')||'').toLowerCase();on=!!MODE.comic&&ty===(cy==='manhwa'||cy==='manga'?cy:'')}a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})};
var drawTopics=function(a){$('topics').innerHTML=a.filter(function(t){return !(t&&t.url==='/channels')&&topicOf(t).g!=='artist'}/* nama artis tidak ditampilkan di bawah header */).map(function(t){
  var o=topicOf(t),on=false;
  if(o.g)on=curTag===lc2(o.g+':'+o.v)||!!(curPost&&(curPost.tags[o.g]||[]).some(function(x){return lc2(x)===lc2(o.v)}));
  else if(o.l)on=cur!=null&&lc2(o.l)===lc2(cur);
  return '<a'+(on?' class="on"':'')+' href="'+esc(o.u)+'">'+esc(t.name)+'</a>'}).join('');
 var tp=$('topics'),on=tp.querySelector&&tp.querySelector('a.on');if(on)tp.scrollLeft=Math.max(0,on.offsetLeft-(tp.clientWidth-on.offsetWidth)/2);markNav()};
markNav();
(MODE.comic||MODE.font?Promise.resolve(null):fetch('/data/topics.json').then(function(x){return x.json()})).then(function(a){drawTopics(Array.isArray(a)&&a.length?a:auto)}).catch(function(){drawTopics(auto)});
var list=$('posts'),qs=new URLSearchParams(location.search);
if(list){
 var label=labelFromUrl(),tag=tagFromUrl(),tk='',tv='';
 var cnrm=function(s){return String(s).toLowerCase().replace(/[【\[\(「『][^】\]\)」』]*[】\]\)」』]/g,' ').replace(/[^\p{L}\p{N}]+/gu,'')};
 if(tag.indexOf(':')>0){tk=tag.slice(0,tag.indexOf(':')).toLowerCase();tv=tag.slice(tag.indexOf(':')+1);if(tk==='file')tk='category'}
 YT=/^(vtubers?|youtubers?)$/.test(tk);
 /* HOME = beranda (post biasa): hanya 4 post terbaru + Lihat semua, tanpa nomor halaman. Daftar lengkap + nomor halaman ada di /?all=1 (tanpa slider). */
 var HOME=!MODE.comic&&!MODE.channel&&!MODE.font&&!label&&!tv&&!qs.get('q')&&!qs.get('all')&&!qs.get('page');
 /* beranda: tombol List/Grid disembunyikan (hanya "Lihat semua"); tetap ada di halaman semua postingan, kategori, dll. */
 if(HOME){var vb0=$('view');if(vb0)vb0.style.display='none';document.body.classList.add('is-home')}
 /* judul manga yang terbuka menutupi bagian di bawahnya (tidak menggeser kotak lain); klik di luar / Esc menutup */
 window.apfCloseTitles=function(){[].forEach.call(document.querySelectorAll('.mt.open,.mg-t.open'),function(x){x.classList.remove('open')})};
 document.addEventListener('click',function(e){if(!(e.target.closest&&e.target.closest('.mt,.mg-t')))apfCloseTitles()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')apfCloseTitles()});
 /* halaman Manga/Manhwa: daftar berupa kotak sampul rapat (banyak judul per baris), tombol List/Grid disembunyikan */
 if(MODE.comic){list.classList.add('mgl');var vb1=$('view');if(vb1)vb1.style.display='none';
  var tg=function(e){var h=e.target.closest&&e.target.closest('.mgl h3.mt');if(h&&(e.type==='click'||e.key==='Enter'||e.key===' ')){e.preventDefault();var o=h.classList.contains('open');apfCloseTitles();if(!o)h.classList.add('open')}};
  list.addEventListener('click',tg);list.addEventListener('keydown',tg)}
 if(!MODE.comic&&!MODE.channel&&!MODE.font&&!label&&!tv&&!HOME&&!qs.get('q')){$('ttl').textContent='Semua Postingan';document.title='Semua Postingan — All Pirate File'}
 var data=label?P.filter(function(p){return p.labels.some(function(l){return lc2(l)===lc2(label)})}):tv?P.filter(function(p){return (p.tags[tk]||[]).some(function(x){return lc2(x)===lc2(tv)||(YT&&cnrm(x)&&cnrm(x)===cnrm(tv))})}):P.filter(function(p){return !isHid(p)});
 /* Manga / Manhwa: /manga?type=manga atau /manga?type=manhwa. Manhwa = entri yang type/label/tag-nya "Manhwa"; Manga = sisanya. */
 var hasMark=function(p,r){var v=[p.type].concat(p.labels||[]);Object.keys(p.tags||{}).forEach(function(k){v=v.concat(p.tags[k])});return v.some(function(x){return r.test(String(x||'').trim())})};
 /* penanda di comic.json (type / labels / tags): "Manhwa" untuk manhwa, "NSFW" (atau R18, 18+) untuk konten dewasa */
 var isMh=function(p){return hasMark(p,/^manhwa$/i)},isNs=function(p){return hasMark(p,/^(nsfw|r-?18|18\+)$/i)};
 if(MODE.comic){var typ=String(qs.get('type')||'').toLowerCase();
  if(typ==='manhwa'||typ==='manga')data=data.filter(function(p){return isMh(p)===(typ==='manhwa')})}
 if(HOME)fetch('/data/slider.json').then(function(x){return x.json()}).then(slider).catch(function(){});
 /* Bagian Manga dan Manhwa (terpisah) di bawah Postingan Terakhir, dari data/comic.json: 6 judul terbaru masing-masing. Hanya di beranda halaman 1 */
 if(HOME){var mg=document.getElementById('mga'),mw=document.getElementById('mhw');if(mg||mw)fetch('/data/comic.json').then(function(x){return x.json()}).then(function(c){
  c=(Array.isArray(c)?c:(c&&c.posts)||[]).filter(function(p){return p&&!isHid(p)&&p.title});
  c=c.map(function(p){p.slug=String(p.slug||p.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')).toLowerCase();p.date=p.date||'';return p})
   .sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0});
  var sec=function(el,list,title,href){list=list.slice(0,6);if(!el||!list.length)return;
   el.innerHTML='<div class="title"><h2>'+title+'</h2><i></i></div><div class="mg-grid">'+list.map(function(p){
    var u='/k/'+encodeURIComponent(p.slug),n=chList(p).length,t=p.thumb||{};
    return '<div class="mg-c"><a class="mg-m'+(p.image?'':' '+(t.cls||'t1'))+'" href="'+u+'">'+(isNs(p)?'<span class="mg-nsfw mg-nb">NSFW</span>':'')+(p.image?'<img src="'+esc(p.image)+'" alt="" loading="lazy">':'<b>'+esc(t.title||p.title.slice(0,14))+'</b>')+(n?'<em class="mg-n">'+n+' ch</em>':'')+'</a><span class="mg-t" role="button" tabindex="0"><span class="mg-tx">'+esc(p.title)+'</span></span></div>'}).join('')+'</div><div class="sec-more"><a class="more-btn" href="'+href+'">Lihat semua</a></div>';
   if(!el._tg){el._tg=1;var tg2=function(e){var h=e.target.closest&&e.target.closest('.mg-t');if(h&&(e.type==='click'||e.key==='Enter'||e.key===' ')){e.preventDefault();var o=h.classList.contains('open');apfCloseTitles();if(!o)h.classList.add('open')}};el.addEventListener('click',tg2);el.addEventListener('keydown',tg2)}
   el.hidden=false};
  sec(mg,c.filter(function(p){return !isMh(p)}),'Manga','/manga?type=manga');
  sec(mw,c.filter(isMh),'Manhwa','/manga?type=manhwa')}).catch(function(){})}
 /* Bagian Trending: 10 post paling banyak dikomentari (seri -> terbaru). Hanya di beranda, tidak termasuk post sponsor/hidden. */

 if(HOME){var tr=$('trend');if(tr&&tr!==dummy){
  var tp=P.filter(function(p){return !isHid(p)&&!p.sponsored}).sort(function(a,b){return (b.comments-a.comments)||(a.date<b.date?1:a.date>b.date?-1:0)}).slice(0,10);
  if(tp.length>=3){tr.innerHTML='<div class="title"><h2>Trending</h2><i></i></div><div class="trk">'+tp.map(function(p,i){
   var u=MODE.base+encodeURIComponent(p.slug),t=p.thumb;
   return '<a class="tr-c" href="'+u+'"><span class="tr-m'+(p.image?'':' '+t.cls)+'">'+(p.image?'<img src="'+esc(p.image)+'" alt="" loading="lazy">':'<b>'+esc(t.title)+'</b>')+'<em class="tr-n">'+(i+1)+'</em></span><span class="tr-t">'+esc(p.title)+'</span><span class="tr-s">'+(p.hasLabels?esc(p.labels[0])+(p.comments?' · ':''):'')+(p.comments?p.comments+' komentar':'')+'</span></a>'}).join('')+'</div>';
   tr.hidden=false;trendSlide(tr)}}}
 if(MODE.comic){var ty0=qs.get('type'),mt=ty0==='manhwa'?'Manhwa':'Manga';document.title=mt+' — All Pirate File';if(!label&&!tv)$('ttl').textContent=mt}
 if(MODE.font){document.title='Font — All Pirate File';if(!label&&!tv)$('ttl').textContent='Font'}
 if(MODE.channel){document.title=(MODE.anime?'Anime':'Channel')+' — All Pirate File';if(!label&&!tv)$('ttl').textContent=MODE.anime?'Anime Terbaru':'Post Channel Terbaru'}
 if(label)$('ttl').textContent='Label: '+label;
 if(tv)$('ttl').textContent=gname(tk)+': '+tv;
 /* halaman kategori/tag/label: judul disembunyikan dari tampilan (tetap ada untuk pembaca layar & SEO) */
 if(label||tv)$('ttl').style.cssText='position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
 /* halaman: 8 artikel per halaman, nomor halaman di ?page=N */
 var PER=HOME?4:MODE.comic?24:8,page=Math.max(1,parseInt(qs.get('page'),10)||1),pg=document.createElement('div');
 if(YT){list.classList.add('yt-grid');var vb=$('view');if(vb)vb.style.display='none'}
 if(!MODE.comic&&!label){var fam=tk==='category'&&/^(vtubers?|youtubers?)$/i.test(tv)?(/^v/i.test(tv)?'v':'y'):(YT?(/^v/.test(tk)?'v':'y'):'');/* deretan pilihan channel dihilangkan (permintaan): if(fam)chanPicker(list,fam,YT?tv:'') */void fam}
 pg.className='pager';pg.setAttribute('role','navigation');pg.setAttribute('aria-label','Halaman');list.parentNode.insertBefore(pg,list.nextSibling);
 var pageUrl=function(n){var u=new URLSearchParams(location.search);if(n>1)u.set('page',n);else u.delete('page');var q=u.toString();return location.pathname+(q?'?'+q:'')};
 var render=function(a){
  var pages=Math.max(1,Math.ceil(a.length/PER));page=Math.min(Math.max(page,1),pages);
  document.body.classList.toggle('pg-more',!HOME&&!MODE.comic&&!MODE.channel||page>1); /* HP: slider disembunyikan di halaman 2 dst (lihat style.css) */
  list.innerHTML=a.length?a.slice((page-1)*PER,page*PER).map(card).join(''):'<div class="empty">Tidak ada artikel.</div>';
  if(HOME){pg.innerHTML=a.length>PER?'<a class="more-btn" href="/?all=1">Lihat semua</a>':'';return}
  if(pages<2){pg.innerHTML='';return}
  /* nomor halaman: jendela 8 angka (1-8). Tetap 1-8 sampai halaman 8, lalu bergeser satu per satu (2-9, 3-10, ...) */
  var h='<button type="button" data-p="1"'+(page<2?' disabled':'')+' aria-label="Halaman pertama" title="Halaman pertama">\u00ab</button><button type="button" data-p="'+(page-1)+'"'+(page<2?' disabled':'')+' aria-label="Sebelumnya">\u2039</button>',W=8,st=Math.max(1,page-W+2),en=Math.min(pages,st+W-1);
  st=Math.max(1,en-W+1);
  for(var n=st;n<=en;n++)h+='<button type="button" data-p="'+n+'"'+(n===page?' class="on" aria-current="page"':'')+'>'+n+'</button>';
  h+='<button type="button" data-p="'+(page+1)+'"'+(page>=pages?' disabled':'')+' aria-label="Berikutnya">\u203a</button><button type="button" data-p="'+pages+'"'+(page>=pages?' disabled':'')+' aria-label="Halaman terakhir" title="Halaman terakhir">\u00bb</button>';
  pg.innerHTML=h};
 pg.onclick=function(e){var b=e.target.closest&&e.target.closest('button[data-p]');if(!b||b.disabled)return;
  page=parseInt(b.getAttribute('data-p'),10);history.pushState(null,'',pageUrl(page));render(data);
  window.scrollTo(0,0)};
 window.addEventListener('popstate',function(){if(qs.get('q'))return;page=Math.max(1,parseInt(new URLSearchParams(location.search).get('page'),10)||1);render(data)});
 if(!qs.get('q'))render(data);
 /* kait untuk tag-info.js: tab Post/Livestream/Video menyaring daftar tag (pagination ikut) */
 var all=data;window.apfAll=function(){return all};
 window.apfFilter=function(fn){data=fn?all.filter(fn):all;page=1;history.replaceState(null,'',pageUrl(1));render(data)};
 $('view').onclick=function(){var g=list.classList.toggle('grid');$('vl').textContent=g?'Grid':'List'};
}else{
 var slug=(qs.get('s')||decodeURIComponent(location.pathname.split('/').filter(Boolean).pop()||'')).toLowerCase();
 var p=P.concat(HID).filter(function(x){return x.slug===slug})[0],a=$('article');
 /* tautan lama: post yang sudah dipindah ke data lain (komik -> /k/slug, channel -> /c/slug, post biasa -> /g/slug) dialihkan */
 if(!p)[['/data/comic.json','/k/',MODE.comic],['/data/channel.json','/c/',MODE.channel&&!MODE.anime],['/data/anime.json','/a/',MODE.anime],['/data/font.json','/f/',MODE.font],['/data/posts.json','/g/',!MODE.comic&&!MODE.channel&&!MODE.font]].forEach(function(o){if(o[2])return;
  fetch(o[0]).then(function(r){return r.json()}).then(function(c){c=Array.isArray(c)?c:(c&&c.posts)||[];
   if(c.some(function(x){return x&&String(x.slug||'').toLowerCase()===slug}))location.replace(o[1]+encodeURIComponent(slug))}).catch(function(){})});
 if(!p){document.title='404 - Artikel tidak ditemukan — All Pirate File';a.innerHTML='<div style="text-align:center;padding:56px 0"><p style="margin:0;font-size:80px;line-height:1;font-weight:700;color:var(--link)">404</p><h1 style="margin:12px 0 8px;font-size:22px;font-weight:600;color:var(--head)">Artikel tidak ditemukan</h1><p style="margin:0 0 24px;color:var(--alt);font-size:14px;line-height:1.6">Alamat yang kamu buka tidak ada, sudah dihapus, atau salah ketik.</p><a href="/" style="display:inline-flex;padding:11px 20px;border-radius:8px;background:var(--link);color:#fff;font-size:14px;font-weight:600">Kembali ke beranda</a></div>'}
 else{
  cur=p.labels[0];curPost=p;
  document.title=p.title+' — Fletro Pro';
  var d=document.querySelector('meta[name=description]');if(d)d.content=p.excerpt;
  if(p.fullpage){$('layout').classList.add('full');document.querySelector('aside').style.display='none'}
  /* tombol ke artikel lain di dalam "content": tulis [post:slug] atau [post:slug|Teks tombol] */
  /* hapus baris "Copy" sisa tempel dari GitHub yang berdiri tepat sebelum kotak kode */
  var cc=function(t){return String(t).replace(/(^|\n)[ \t]*Copy[ \t]*(?=\r?\n[ \t]*<pre)/g,'$1')};
  var pb=function(t){return t.replace(/\[post:([a-z0-9_-]+)(?:\|([^\]\n]*))?\]/gi,function(m,s,l){s=s.toLowerCase();
   var q=P.concat(HID).filter(function(x){return x.slug===s})[0];
   if(!q){try{console.warn('[post:'+s+'] tidak ditemukan di posts.json')}catch(e){}return ''}
   return '<a class="postbtn" href="'+MODE.base+encodeURIComponent(q.slug)+'">'+esc((l&&l.trim())||q.title)+'</a>'})};
  /* jenis post (video / komik) ditentukan dari category/tag/label lewat config.js -> postTypes */
  var ty=postType(p),vd=videos(p),ent=p.content&&!MODE.anime?'<div class="entry">'+pb(cc(p.content))+'</div>':'';
  a.classList.remove('is-video','is-comic');
  var hd='<div class="crumb" hidden></div><h1>'+esc(p.title)+'</h1>'+authorLine(p)+'<div class="meta"><span>'+fmt(p.date)+'</span></div>';
  var lay=$('layout');lay.classList.remove('yt');
  var oldRec=document.querySelector('aside .yt-rec');if(oldRec)oldRec.remove();
  if(ty==='video'&&vd){
   /* VIDEO (YouTuber/VTuber): tata letak mirip halaman tonton YouTube */
   a.classList.add('is-video');lay.classList.add('yt');
   var hs=[]; /* tag & kategori disembunyikan di halaman video */
   var rs=related(p,true),sd=document.querySelector('aside');if(rs&&sd)sd.insertAdjacentHTML('afterbegin',rs);
   a.innerHTML='<div class="crumb" hidden></div>'+vd+(isMemb(p)?'<div class="vmem" id="vmem" hidden></div>':'')+'<h1>'+esc(p.title)+'</h1>'+
    '<div class="yt-ch">'+chHead(p)+'<div id="yt-actions"></div></div>'+
    '<div class="yt-desc clamp"><div class="yt-body"><div class="yt-meta"><b>'+fmt(p.date)+'</b>'+(hs.length?' <span class="yt-tags">'+hs.slice(0,6).join(' ')+'</span>':'')+'</div>'+ent+'</div><button type="button" class="yt-more">Selengkapnya</button></div>'+
    gallery(p)+audios(p)+(vd&&VDL?'':downloads(p))+'<a class="back" href="'+MODE.home+'">\u2190 Semua artikel</a>';
   var dsc=a.querySelector('.yt-desc'),bd=dsc.querySelector('.yt-body'),mb=dsc.querySelector('.yt-more');
   if(bd.scrollHeight<=bd.clientHeight+2){dsc.classList.remove('clamp');mb.hidden=true}
   mb.onclick=function(){var c=dsc.classList.toggle('clamp');mb.textContent=c?'Selengkapnya':'Tampilkan lebih sedikit'}}
  else{
   if(ty==='comic')a.classList.add('is-comic');
   /* membaca chapter (?ch=N): sampul besar & sinopsis disembunyikan agar halaman chapter langsung terlihat; info manga ada di Daftar chapter */
   var rd=ty==='comic'&&chCur(p)>0;if(rd)recRead(p,chCur(p));
   /* halaman chapter: hanya gambar (plus navigasi chapter), tanpa info, tag, komentar, atau rekomendasi */
   a.innerHTML=rd?gallery(p):hd+thumb(p,true)+ent+gallery(p)+bottomRows(p)+vd+audios(p)+(vd&&VDL?'':downloads(p))+related(p)+'<a class="back" href="'+MODE.home+'">\u2190 Semua artikel</a>'}
  bindVideos();fillChAv();bindAudios();bindGallery(p);bindCode();
 }
}
}

/* Trending di PC: geser dengan drag mouse atau tombol panah (di HP tetap geser jari bawaan browser) */
function trendSlide(tr){var k=tr.querySelector('.trk'),h=tr.querySelector('.title');if(!k||!h)return;
 var nav=document.createElement('div');nav.className='tr-nav';
 nav.innerHTML='<button type="button" aria-label="Geser ke kiri">\u2039</button><button type="button" aria-label="Geser ke kanan">\u203A</button>';
 h.appendChild(nav);var bs=nav.children;
 function mark(){var max=k.scrollWidth-k.clientWidth;nav.hidden=max<2;bs[0].disabled=k.scrollLeft<2;bs[1].disabled=k.scrollLeft>max-2}
 [-1,1].forEach(function(d,i){bs[i].onclick=function(){k.scrollBy({left:d*k.clientWidth*.8,behavior:'smooth'})}});
 k.addEventListener('scroll',mark);window.addEventListener('resize',mark);mark();
 var down=false,x=0,s=0,moved=false;
 k.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=false;x=e.clientX;s=k.scrollLeft});
 window.addEventListener('pointermove',function(e){if(!down)return;var d=e.clientX-x;if(Math.abs(d)>5){moved=true;k.classList.add('drag')}if(moved)k.scrollLeft=s-d});
 function up(){down=false;k.classList.remove('drag')}
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
 k.addEventListener('dragstart',function(e){e.preventDefault()});
 /* setelah digeser, jangan sampai kartu ikut terbuka */
 k.addEventListener('click',function(e){if(moved){e.preventDefault();moved=false}},true)}

function slider(f){
 if(!Array.isArray(f)||!f.length)return;
 var tr=$('track'),sl=$('slider'),dots=$('dots'),i=0,timer;
 tr.innerHTML=f.map(function(s){
  var cap='<div class="cap">'+(s.label||s.date?'<small>'+esc([s.label,s.date?fmt(s.date):''].filter(Boolean).join(' · '))+'</small>':'')+(s.title?'<h3>'+esc(s.title)+'</h3>':'')+'</div>';
  var href=esc(s.url||'#');
  return s.image?'<a class="slide" href="'+href+'"><img src="'+esc(s.image)+'" alt="'+esc(s.title||'')+'" loading="lazy">'+cap+'</a>'
   :'<a class="slide ph thumb '+esc(s.cls||'t1')+'" href="'+href+'">'+cap+'</a>'}).join('');
 dots.innerHTML=f.map(function(_,k){return '<button aria-label="Slide '+(k+1)+'"></button>'}).join('');
 sl.hidden=false;
 var go=function(n){i=(n+f.length)%f.length;tr.scrollTo({left:i*tr.clientWidth})};
 var mark=function(){i=Math.round(tr.scrollLeft/tr.clientWidth);[].forEach.call(dots.children,function(d,k){d.className=k===i?'on':''})};
 tr.addEventListener('scroll',mark);mark();
 $('sprev').onclick=function(){go(i-1)};$('snext').onclick=function(){go(i+1)};
 [].forEach.call(dots.children,function(d,k){d.onclick=function(){go(k)}});
 var play=function(){clearInterval(timer);if(f.length>1)timer=setInterval(function(){go(i+1)},5000)};
 sl.onmouseenter=function(){clearInterval(timer)};sl.onmouseleave=play;play();
}
})();

document.addEventListener('change',function(e){var t=e.target;if(!t.classList||!t.classList.contains('vpick'))return;
 var b=document.querySelector('.vtabs button[data-g="'+t.value+'"]');if(b)b.click()});
