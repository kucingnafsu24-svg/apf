/* Fitur tambahan, berdiri sendiri (tidak mengubah app.js):
   1) Menu topik (mobile): tombol buka/tutup panel samping
   2) Navigasi artikel Sebelumnya / Selanjutnya di post.html */
(function(){
 var MODE=window.APF_MODE||{comic:false,data:'/data/posts.json',base:'/g/',home:'/'};
 /* ---------- 1a) Topik, Dukung Kami & Channel (komputer) ----------
    >=1200px : kolom KIRI berisi Topik (atas), Dukung Kami, lalu Channel (daftar ke bawah)
    761-1199 : Topik di bagian atas kolom kanan
    <=760px  : seperti semula (menu garis tiga di HP) */
 try{
  var lay=document.getElementById('layout'),tpe=document.getElementById('topics'),sdr=document.querySelector('aside');
  if(lay&&tpe&&sdr){
   var mk=function(el){if(!el)return null;var c=document.createComment('home');el.parentNode.insertBefore(c,el);return {el:el,c:c}};
   var H={tp:mk(tpe),tk:mk(sdr.querySelector('.w-tk')),ch:mk(document.getElementById('chh'))};
   var sl=document.createElement('div');sl.className='sl';
   var back=function(h){if(h&&h.c.nextSibling!==h.el)h.c.parentNode.insertBefore(h.el,h.c.nextSibling)};
   var mqW=window.matchMedia('(min-width:1200px)'),mqM=window.matchMedia('(min-width:761px)');
   var placeSl=function(){
    if(mqW.matches){
     if(!sl.parentNode)lay.insertBefore(sl,lay.firstChild);
     [H.tp,H.tk,H.ch].forEach(function(h){if(h&&h.el.parentNode!==sl)sl.appendChild(h.el)});
     lay.classList.add('has-sl');
    }else{
     lay.classList.remove('has-sl');
     back(H.tk);back(H.ch);
     if(mqM.matches){if(tpe.parentNode!==sdr)sdr.insertBefore(tpe,sdr.firstChild)}else back(H.tp);
     if(sl.parentNode)sl.parentNode.removeChild(sl);
    }
    window.dispatchEvent(new Event('resize'));
   };
   placeSl();
   [mqW,mqM].forEach(function(q){if(q.addEventListener)q.addEventListener('change',placeSl);else if(q.addListener)q.addListener(placeSl)});
  }
 }catch(e){}

 /* ---------- 1) Menu topik mobile ---------- */
 try{
  var b=document.getElementById('menu'),B=document.body;
  if(b){
   var set=function(o){B.classList.toggle('topics-open',o);b.setAttribute('aria-expanded',o?'true':'false')};
   b.addEventListener('click',function(e){e.stopPropagation();set(!B.classList.contains('topics-open'))});
   document.addEventListener('click',function(e){if(B.classList.contains('topics-open')&&!(e.target.closest&&e.target.closest('#topics')))set(false)});
   document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
  }
 }catch(e){}

 /* ---------- 1b) Dock Trakteer bawah (mobile) ---------- */
 try{
  var dk=document.getElementById('dock'),dx=document.getElementById('dock-x');
  if(dk&&dx){
   var mq=window.matchMedia('(max-width:760px)');
   var key='dock-min',saved=false;
   try{saved=sessionStorage.getItem(key)==='1'}catch(e){}
   var paint=function(min){
    dk.classList.toggle('min',min);
    dx.innerHTML=min?'&#9650;':'&#10005;';
    dx.setAttribute('aria-label',min?'Buka':'Tutup');
    document.body.classList.toggle('has-dock',!min&&mq.matches);
   };
   var tk=dk.querySelector('.s-tk');if(tk)tk.textContent='Donate kami disini';
   dk.hidden=false;
   paint(saved);
   dx.addEventListener('click',function(){
    var m=!dk.classList.contains('min');
    paint(m);try{sessionStorage.setItem(key,m?'1':'0')}catch(e){}
   });
   var onmq=function(){paint(dk.classList.contains('min'))};
   if(mq.addEventListener)mq.addEventListener('change',onmq);
  }
 }catch(e){}

 /* ---------- 2) Sebelumnya / Selanjutnya ---------- */
 var art=document.getElementById('article');
 if(!art||MODE.comic)return; /* komik: pindah chapter saja, tanpa navigasi ke judul lain */

 try{
  var css='.pnav{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:36px}'+
   '.pnav a{display:flex;flex-direction:column;gap:4px;min-width:0;padding:14px 16px;border:1px solid var(--line);border-radius:10px;background:var(--card);transition:border-color .15s}'+
   '.pnav a:hover{border-color:var(--link)}'+
   '.pnav small{font-size:12px;color:var(--link);font-weight:500}'+
   '.pnav b{font-size:14px;line-height:1.4;font-weight:600;color:var(--head);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}'+
   '.pnav .nx{text-align:right}'+
   '@media(max-width:760px){.pnav{margin-top:28px;gap:8px}.pnav a{padding:12px}.pnav b{font-size:13px}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 }catch(e){}

 function slugOf(p){
  var s=p.slug;
  if(s==null||s==='')s=String(p.title||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  return String(s).toLowerCase();
 }
 var qs=new URLSearchParams(location.search);
 var cur=(qs.get('s')||decodeURIComponent(location.pathname.split('/').filter(Boolean).pop()||'')).toLowerCase();

 function build(list){
  /* satu entri per slug (yang pertama), urut terbaru -> terlama; tanggal sama mengikuti urutan file */
  var seen={},items=[];
  list.forEach(function(p,k){
   if(!p||typeof p!=='object')return;
   var s=slugOf(p);if(!s||seen[s])return;seen[s]=1;
   items.push({slug:s,title:String(p.title||'Tanpa judul'),date:String(p.date||''),k:k});
  });
  items.sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:a.k-b.k});
  var i=-1;items.forEach(function(x,n){if(x.slug===cur)i=n});
  if(i<0)return null;
  var older=items[i+1]||null,newer=items[i-1]||null;
  if(!older&&!newer)return null;
  var nav=document.createElement('div');
  nav.className='pnav';nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Navigasi artikel');
  function box(x,cls,label){
   if(!x){nav.appendChild(document.createElement('span'));return}
   var a=document.createElement('a');a.className=cls;a.href=MODE.base+encodeURIComponent(x.slug);
   a.rel=cls==='pv'?'prev':'next';
   var s=document.createElement('small');s.textContent=label;
   var t=document.createElement('b');t.textContent=x.title;
   a.appendChild(s);a.appendChild(t);nav.appendChild(a);
  }
  box(older,'pv','\u2039 Sebelumnya');box(newer,'nx','Selanjutnya \u203a');
  return nav;
 }

 var navEl=null,done=false;
 function place(){
  if(done||!navEl)return;
  if(!art.querySelector('h1'))return;            /* tunggu artikel selesai dirender app.js */
  if(art.querySelector('.pnav')){done=true;return}
  var rec=art.querySelector('.rec'),back=art.querySelector('a.back');
  if(rec)art.insertBefore(navEl,rec);
  else if(back)art.insertBefore(navEl,back);
  else art.appendChild(navEl);
  done=true;
 }

 fetch(MODE.data).then(function(r){return r.json()}).then(function(list){
  if(!Array.isArray(list))return;
  navEl=build(list);if(!navEl)return;
  place();
  if(!done){
   var mo=new MutationObserver(function(){place();if(done)mo.disconnect()});
   mo.observe(art,{childList:true});
  }
 }).catch(function(){});
})();
