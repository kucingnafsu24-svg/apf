/* Bagian Channel di beranda (bawah Manga): channel VTuber & YouTuber dari data/channel.json.
   Logika sama dengan channels.html. Hanya tampil di beranda halaman 1. */
(function(){
 var box=document.getElementById('chh');if(!box)return;
 var M=window.APF_MODE||{};if(M.comic||M.channel)return;
 var qs=new URLSearchParams(location.search);if(qs.get('label')||qs.get('tag')||qs.get('q')||qs.get('all')||qs.get('page'))return;
 if(!/^\/(index\.html)?$/.test(location.pathname))return;
 var MAX=8;
 var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var lc=function(x){return String(x).toLowerCase()};
 var CI=(window.APF_CONFIG&&window.APF_CONFIG.channels)||{};
 var fmt=function(t){if(!t)return '';var x=new Date(t);return isNaN(x)?'':x.toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'})};
 var nk=function(g,v){return String(g).trim().toLowerCase().replace(/[-_]+/g,' ').replace(/\s+/g,' ')+':'+String(v).trim().toLowerCase().replace(/\s+/g,' ')};
 var chs=[],f='all';
 /* kumpulkan channel dari tag vtubers / youtubers pada setiap post.
    Nama yang sama (huruf besar/kecil, titik, spasi, atau teks dalam kurung 【】[]() berbeda) digabung jadi satu channel. */
 var nrm=function(s){return String(s).toLowerCase().replace(/[【\[\(「『][^】\]\)」』]*[】\]\)」』]/g,' ').replace(/[^\p{L}\p{N}]+/gu,'')};
 function build(list){
  var m={};
  list.forEach(function(p){
   if(!p||typeof p!=='object'||p.hidden===true||p.hidden==='true')return;
   var t=Date.parse(String(p.date||'').slice(0,10))||0;
   Object.keys(p.tags||{}).forEach(function(k){
    var kl=lc(k),fam=/^vtubers?$/.test(kl)?'v':/^youtubers?$/.test(kl)?'y':'';
    if(!fam)return;
    [].concat(p.tags[k]||[]).forEach(function(n){
     n=String(n).trim();if(!n)return;
     var key=nrm(n)||lc(n),c=m[key]||(m[key]={n:n,fams:{},gk:{},c:0,t:0,seen:{},vr:{}});
     c.fams[fam]=1;if(!c.gk[fam])c.gk[fam]=kl;
     var sl=String(p.slug||p.title||''),v=c.vr[lc(n)]||(c.vr[lc(n)]={n:n,c:0,seen:{}});
     if(!v.seen[sl]){v.seen[sl]=1;v.c++}
     if(c.seen[sl])return;c.seen[sl]=1;
     c.c++;if(t>c.t)c.t=t})})});
  return Object.keys(m).map(function(k){var c=m[k],b=null;
   Object.keys(c.vr).forEach(function(x){var v=c.vr[x];if(!b||v.c>b.c||(v.c===b.c&&v.n.length<b.n.length))b=v});
   c.n=b.n;c.g=c.fams.v?c.gk.v:c.gk.y;c.fam=c.fams.v?'v':'y';
   c.label=(c.fams.v?'VTuber':'')+(c.fams.v&&c.fams.y?' · ':'')+(c.fams.y?'YouTuber':'');
   return c})}

 /* Carousel: tampil 3 channel (1 di layar sempit), otomatis bergulir satu per satu, urut dari yang terbaru di-update. */
 var timer=null,GAP=12,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 var inSl=function(){return !!(box.closest&&box.closest('.sl'))};
 var perView=function(){return inSl()?999:(window.innerWidth<=560?1:3)};
 var card=function(c){var d=fmt(c.t);
  return '<a class="chc" href="/'+encodeURIComponent(c.g)+'/'+encodeURIComponent(c.n)+'"><i'+(c.img?' style="background-image:url(\''+esc(c.img)+'\')"':'')+'>'+(c.img?'':esc(c.n.charAt(0).toUpperCase()))+'</i>'+
   '<div><b>'+esc(c.n)+'</b><span>'+c.label+' · '+c.c+' post</span>'+(d?'<span>Terakhir: '+d+'</span>':'')+'</div></a>'};
 function draw(){
  var N=perView(),trk=box.querySelector('.chh-g'),car=trk.parentNode;
  clearInterval(timer);timer=null;
  var a=chs.filter(function(c){return f==='all'||c.fams[f]}).sort(function(x,y){return y.t-x.t||y.c-x.c||x.n.localeCompare(y.n)});
  if(inSl())a=a.slice(0,MAX);
  var loop=a.length>N&&!reduce,list=loop?a.concat(a.slice(0,N)):a;
  car.style.setProperty('--n',N);car.classList.toggle('static',!loop);
  trk.style.transition='none';trk.style.transform='translateX(0)';
  trk.innerHTML=list.map(card).join('');
  if(!loop)return;
  var i=0,paused=false,step=function(){var c0=trk.children[0];return c0?c0.offsetWidth+GAP:0};
  car.onmouseenter=car.onfocusin=function(){paused=true};
  car.onmouseleave=car.onfocusout=function(){paused=false};
  car.ontouchstart=function(){paused=true;setTimeout(function(){paused=false},6000)};
  trk.ontransitionend=function(){if(i>=a.length){trk.style.transition='none';i=0;trk.style.transform='translateX(0)'}};
  timer=setInterval(function(){
   if(paused||document.hidden||!box.isConnected)return;
   i++;trk.style.transition='transform .6s ease';trk.style.transform='translateX(-'+(i*step())+'px)'},3500)}
 var lastN=perView();window.addEventListener('resize',function(){var n=perView();if(n!==lastN){lastN=n;if(chs.length)draw()}});
 Promise.all([fetch('/data/channel.json').then(function(r){return r.json()}),
  fetch('/data/tag-info.json').then(function(r){return r.json()}).catch(function(){return {}})]).then(function(rs){
  var d=rs[0],ti=rs[1]||{},TI={};
  Object.keys(ti).forEach(function(k){var i=k.indexOf(':');if(i>0)TI[nk(k.slice(0,i),k.slice(i+1))]=ti[k]||{}});
  chs=build(Array.isArray(d)?d:(d&&d.posts)||[]);
  if(!chs.length)return;
  chs.forEach(function(c){var vs=Object.keys(c.vr).map(function(x){return c.vr[x].n}),t=null;
  vs.unshift(c.n);vs.forEach(function(n){['vtubers','youtubers'].forEach(function(g){t=t||TI[nk(g,n)]})});
  c.img=(CI[c.n]||(t&&typeof t.image==='string'&&/^(https?:\/\/|\/(?!\/))/.test(t.image)?t.image:''))||''});
  var nv=chs.filter(function(c){return c.fams.v}).length,ny=chs.filter(function(c){return c.fams.y}).length;
  box.innerHTML='<div class="title"><h2>Channel</h2><i></i></div>'+
   '<div class="chtabs" role="tablist"><button type="button" class="on" data-f="all">Semua <b>'+chs.length+'</b></button><button type="button" data-f="v">VTuber <b>'+nv+'</b></button><button type="button" data-f="y">YouTuber <b>'+ny+'</b></button></div><div class="chcar"><div class="chtrk chh-g"></div></div><div class="sec-more"><a class="more-btn" href="/channels">Lihat semua</a></div>';
  [].forEach.call(box.querySelectorAll('.chtabs button'),function(b){b.onclick=function(){f=b.getAttribute('data-f');
   [].forEach.call(box.querySelectorAll('.chtabs button'),function(x){x.className=x===b?'on':''});draw()}});
  draw();box.hidden=false}).catch(function(){})
})();
