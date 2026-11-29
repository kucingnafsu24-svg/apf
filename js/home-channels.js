/* Bagian Channel di beranda (bawah Manga): channel VTuber & YouTuber dari data/channel.json.
   Logika sama dengan channels.html. Hanya tampil di beranda halaman 1. */
(function(){
 var box=document.getElementById('chh');if(!box)return;
 var M=window.APF_MODE||{};if(M.comic||M.channel)return;
 var qs=new URLSearchParams(location.search);if(qs.get('label')||qs.get('tag')||qs.get('q'))return;
 if(!/^\/(index\.html)?$/.test(location.pathname))return;
 var MAX=8;
 var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var lc=function(x){return String(x).toLowerCase()};
 var CI=(window.APF_CONFIG&&window.APF_CONFIG.channels)||{};
 var fmt=function(t){if(!t)return '';var x=new Date(t);return isNaN(x)?'':x.toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'})};
 var nk=function(g,v){return String(g).trim().toLowerCase().replace(/[-_]+/g,' ').replace(/\s+/g,' ')+':'+String(v).trim().toLowerCase().replace(/\s+/g,' ')};
 var chs=[],f='all';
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
     var id=fam+'|'+lc(n),c=m[id]||(m[id]={n:n,fam:fam,g:kl,c:0,t:0,seen:{}});
     var sl=String(p.slug||p.title||'');if(c.seen[sl])return;c.seen[sl]=1;
     c.c++;if(t>c.t)c.t=t})})});
  return Object.keys(m).map(function(k){return m[k]})}
 function draw(){
  var a=chs.filter(function(c){return f==='all'||c.fam===f}).sort(function(x,y){return y.c-x.c||x.n.localeCompare(y.n)}).slice(0,MAX);
  box.querySelector('.chh-g').innerHTML=a.map(function(c){
   var d=fmt(c.t);
   return '<a class="chc" href="/'+encodeURIComponent(c.g)+'/'+encodeURIComponent(c.n)+'"><i'+(c.img?' style="background-image:url(\''+esc(c.img)+'\')"':'')+'>'+(c.img?'':esc(c.n.charAt(0).toUpperCase()))+'</i>'+
    '<div><b>'+esc(c.n)+'</b><span>'+(c.fam==='v'?'VTuber':'YouTuber')+' · '+c.c+' post</span>'+(d?'<span>Terakhir: '+d+'</span>':'')+'</div></a>'}).join('')}
 Promise.all([fetch('/data/channel.json').then(function(r){return r.json()}),
  fetch('/data/tag-info.json').then(function(r){return r.json()}).catch(function(){return {}})]).then(function(rs){
  var d=rs[0],ti=rs[1]||{},TI={};
  Object.keys(ti).forEach(function(k){var i=k.indexOf(':');if(i>0)TI[nk(k.slice(0,i),k.slice(i+1))]=ti[k]||{}});
  chs=build(Array.isArray(d)?d:(d&&d.posts)||[]);
  if(!chs.length)return;
  chs.forEach(function(c){var t=TI[nk(c.g,c.n)]||TI[nk(/^v/i.test(c.g)?'youtubers':'vtubers',c.n)];c.img=(CI[c.n]||(t&&typeof t.image==='string'&&/^(https?:\/\/|\/(?!\/))/.test(t.image)?t.image:''))||''});
  var nv=chs.filter(function(c){return c.fam==='v'}).length,ny=chs.length-nv;
  box.innerHTML='<div class="title"><h2>Channel</h2><i></i><a class="mg-all" href="/channels">Lihat semua</a></div>'+
   '<div class="chtabs" role="tablist"><button type="button" class="on" data-f="all">Semua <b>'+chs.length+'</b></button><button type="button" data-f="v">VTuber <b>'+nv+'</b></button><button type="button" data-f="y">YouTuber <b>'+ny+'</b></button></div><div class="chgrid chh-g"></div>';
  [].forEach.call(box.querySelectorAll('.chtabs button'),function(b){b.onclick=function(){f=b.getAttribute('data-f');
   [].forEach.call(box.querySelectorAll('.chtabs button'),function(x){x.className=x===b?'on':''});draw()}});
  draw();box.hidden=false}).catch(function(){})
})();
