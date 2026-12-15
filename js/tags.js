/* Halaman /tags: semua tag (artist, vtuber, dll) dari file data, dengan jumlah post. */
(function(){
var $=function(i){return document.getElementById(i)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var SRC=[['Post','posts.json','/'],['Komik','comic.json','/manga'],['Channel','channel.json','/c'],['Font','font.json','/font']];
var PRETTY=['artist','genre','category','parody','tag','cosplayer','game pc','language','publisher','developer','vtubers','vtuber','youtubers','youtuber'];
var NAMES=(window.APF_CONFIG&&window.APF_CONFIG.tagGroups)||{},sets=[],cur=0;
function gname(k){for(var n in NAMES)if(n.toLowerCase()===k)return NAMES[n];return k.charAt(0).toUpperCase()+k.slice(1)}
/* sama dengan tautan tag di halaman artikel */
function link(src,k,v){
 var direct=src==='/'||(src==='/c'&&/^(vtubers?|youtubers?)$/.test(k));
 if(direct&&PRETTY.indexOf(k)>-1)return '/'+encodeURIComponent(k.replace(/\s+/g,'-'))+'/'+encodeURIComponent(v);
 return (direct?'/':src)+'?tag='+encodeURIComponent(k+':'+v)}
function collect(data){
 var G={};(Array.isArray(data)?data:[]).forEach(function(p){
  var t=p&&p.tags,seen={};if(!t||typeof t!=='object'||Array.isArray(t))return;
  Object.keys(t).forEach(function(key){var k=key.toLowerCase();if(k==='poster'||k==='image')return;if(k==='file')k='category';
   [].concat(t[key]).forEach(function(x){var v=String(x).trim(),id=k+'|'+v.toLowerCase();if(!v||seen[id])return;seen[id]=1;
    var g=G[k]||(G[k]={}),e=g[v.toLowerCase()]||(g[v.toLowerCase()]={v:v,n:0});e.n++})})});
 return G}
/* /tags#vtubers dll: hanya tampilkan satu kelompok */
var ALIAS={vtubers:['vtubers','vtuber'],youtubers:['youtubers','youtuber']};
function only(){var h=decodeURIComponent(location.hash.slice(1)).toLowerCase();return h?ALIAS[h]||[h]:null}
function has(s,w){return !w||w.some(function(k){return s.g[k]})}
function draw(){
 var q=$('tq').value.trim().toLowerCase(),s=sets[cur],w=only();
 [].forEach.call($('tabs').children,function(b,i){b.className=i===cur?'on':''});
 var keys=s?Object.keys(s.g).sort():[];
 var k=w?keys.filter(function(x){return w.indexOf(x)>-1})[0]:keys[0];
 /* satu jenis saja yang tampil: tombol jenis -> #category, #vtubers, dst */
 $('types').innerHTML=keys.map(function(x){return '<a'+(x===k?' class="on"':'')+' href="#'+encodeURIComponent(x)+'">'+esc(gname(x))+'</a>'}).join('');
 var list=k?Object.keys(s.g[k]).filter(function(v){return v.indexOf(q)>-1}).sort():[];
 $('out').innerHTML=list.length?'<h2>'+esc(gname(k))+'</h2><div class="tg-l">'+list.map(function(v){var e=s.g[k][v];
   return '<a href="'+esc(link(s.home,k,e.v))+'">'+esc(e.v)+'<small>'+e.n+'</small></a>'}).join('')+'</div>':'<p>Tag tidak ditemukan.</p>'}
Promise.all(SRC.map(function(s){return fetch('/data/'+s[1]).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){return {name:s[0],home:s[2],g:collect(d)}}).catch(function(){return null})})).then(function(a){
 sets=a.filter(function(s){return s&&Object.keys(s.g).length});
 sets.forEach(function(s,i){var b=document.createElement('button');b.type='button';b.textContent=s.name;b.onclick=function(){cur=i;draw()};$('tabs').appendChild(b)});
 $('tq').oninput=draw;
 function go(){var w=only(),i=sets.findIndex(function(s){return has(s,w)});if(i>-1&&!(sets[cur]&&has(sets[cur],w)))cur=i;draw()}
 window.addEventListener('hashchange',go);go()});
})();
