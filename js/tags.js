/* Halaman /tags: semua tag (artist, vtuber, dll) dari file data, dengan jumlah post. */
(function(){
var $=function(i){return document.getElementById(i)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var SRC=[['Post','posts.json','/'],['Komik','comic.json','/manga'],['Channel','channel.json','/c'],['Anime','anime.json','/anime'],['Font','font.json','/font']];
var PRETTY=['artist','genre','category','parody','tag','cosplayer','game pc','language','publisher','developer','vtubers','vtuber','youtubers','youtuber'];
var NAMES=(window.APF_CONFIG&&window.APF_CONFIG.tagGroups)||{},sets=[],cur=0;
function gname(k){for(var n in NAMES)if(n.toLowerCase()===k)return NAMES[n];return k.charAt(0).toUpperCase()+k.slice(1)}
/* sama dengan tautan tag di halaman artikel */
function link(src,k,v){
 var direct=src==='/'||(src==='/c'&&/^(vtubers?|youtubers?)$/.test(k));
 if(direct&&PRETTY.indexOf(k)>-1)return '/'+encodeURIComponent(k.replace(/\s+/g,'-'))+'/'+encodeURIComponent(v);
 return (direct?'/':src)+'?tag='+encodeURIComponent(k+':'+v)}
function collect(data){
 var G={};(Array.isArray(data)?data:[]).forEach(function(p,pi){
  var t=p&&p.tags,seen={};if(!t||typeof t!=='object'||Array.isArray(t))return;
  Object.keys(t).forEach(function(key){var k=key.toLowerCase();if(k==='poster'||k==='image')return;if(k==='file')k='category';
   [].concat(t[key]).forEach(function(x){var v=String(x).trim(),id=k+'|'+v.toLowerCase();if(!v||seen[id])return;seen[id]=1;
    var g=G[k]||(G[k]={}),e=g[v.toLowerCase()]||(g[v.toLowerCase()]={v:v,n:0,ps:{}});e.n++;e.ps[pi]=1})})});
 return G}
/* /tags#vtubers dll: hanya tampilkan satu kelompok */
var ALIAS={vtubers:['vtubers','vtuber'],youtubers:['youtubers','youtuber']};
function only(){var h=decodeURIComponent(location.hash.slice(1)).toLowerCase();return h?ALIAS[h]||[h]:null}
function has(s,w){return !w||w.some(function(k){return s.g[k]})}
/* info tag dari /data/tag-info.json (aturan pencarian sama dengan tag-info.js: kunci persis, alias, abaikan tanda baca, vtubers <-> youtubers) */
var TI={};
function nk(g,v){return String(g).trim().toLowerCase().replace(/[-_]+/g,' ').replace(/\s+/g,' ')+':'+String(v).trim().toLowerCase().replace(/\s+/g,' ')}
function nk2(x){x=String(x||'');var i=x.indexOf(':');return i<1?'':nk(x.slice(0,i),x.slice(i+1))}
function lo(x){return String(x).replace(/[^\p{L}\p{N}:]+/gu,'')}
function info(g,v){var r=infoRef(g,v);return r&&r.e}
function infoRef(g,v){var k=nk(g,v),lk=lo(k),alt=/^vtubers?:/.test(k)?k.replace(/^vtubers?:/,'youtubers:'):/^youtubers?:/.test(k)?k.replace(/^youtubers?:/,'vtubers:'):'',ks=Object.keys(TI);
 var pass=[function(n,e){return nk2(n)===k},function(n,e){return [].concat(e.alias||[]).some(function(a){return nk2(a)===k})},
  function(n,e){return alt&&nk2(n)===alt}];  /* tanpa pencocokan "abaikan tanda baca": tag yang berbeda tidak boleh berbagi info */
 for(var p=0;p<pass.length;p++)for(var q=0;q<ks.length;q++){var e=TI[ks[q]];if(e&&typeof e==='object'&&pass[p](ks[q],e))return {id:ks[q],e:e}}
 return null}
function loc(i){var UL='id';try{var sl=localStorage.getItem('apf-ui-lang');UL=sl==='en'||sl==='ja'?sl:'id'}catch(e){}
 var ok=function(x){return x&&typeof x==='object'&&!Array.isArray(x)};
 var ov=String(i.lang||'').toLowerCase()===UL?null:UL==='en'?i.en:UL==='ja'?(ok(i.ja)?i.ja:i.en):i.id;
 return ok(ov)?Object.assign({},i,{name:ov.name!=null?ov.name:i.name,desc:ov.desc!=null?ov.desc:i.desc}):i}
function safeUrl(u){return typeof u==='string'&&/^(https?:\/\/|\/(?!\/))/.test(u)}
/* Gabungkan tag yang menunjuk entri tag-info.json yang sama (kunci persis atau "alias"), mis. "Raiden(GI)" + "Raiden Shogun" */
function merge(k,g,q){
 var M={},out=[];
 Object.keys(g).forEach(function(v){var e=g[v],r=infoRef(k,e.v),id=r?r.id:'~'+v,m=M[id];
  if(!m){m=M[id]={ref:r?r.e:null,items:[],ps:{}};out.push(m)}
  m.items.push(e);Object.keys(e.ps).forEach(function(x){m.ps[x]=1})});
 out.forEach(function(m){m.items.sort(function(a,b){return b.n-a.n||(a.v<b.v?-1:1)});m.n=Object.keys(m.ps).length;m.main=m.items[0]});
 return out.filter(function(m){return !q||m.items.some(function(e){return e.v.toLowerCase().indexOf(q)>-1})||String(m.ref&&m.ref.name||'').toLowerCase().indexOf(q)>-1})
  .sort(function(a,b){var x=String(a.ref&&a.ref.name||a.main.v).toLowerCase(),y=String(b.ref&&b.ref.name||b.main.v).toLowerCase();return x<y?-1:x>y?1:0})}
function card(src,k,m){var i=loc(m.ref||{}),e=m.main,name=i.name||e.v,img=safeUrl(i.image)?i.image:'',desc=String(i.desc||'').split('\n')[0],
 also=m.items.length>1?'Juga: '+m.items.slice(i.name&&i.name===e.v?1:0).map(function(x){return x.v}).filter(function(x){return x!==name}).join(', '):'';
 return '<a class="tg-c" href="'+esc(link(src,k,e.v))+'">'+(img?'<img src="'+esc(img)+'" alt="" loading="lazy">':'<span class="tg-av">'+esc(Array.from(name)[0].toUpperCase())+'</span>')+
  '<span class="tg-x"><b>'+esc(name)+'</b><small>'+m.n+' post</small>'+(desc?'<em>'+esc(desc)+'</em>':'')+(also&&also!=='Juga: '?'<em>'+esc(also)+'</em>':'')+'</span></a>'}
function draw(){
 var q=$('tq').value.trim().toLowerCase(),s=sets[cur],w=only();
 [].forEach.call($('tabs').children,function(b,i){b.className=i===cur?'on':''});
 var keys=s?Object.keys(s.g).sort():[];
 var k=w?keys.filter(function(x){return w.indexOf(x)>-1})[0]:keys[0];
 /* satu jenis saja yang tampil: tombol jenis -> #category, #vtubers, dst */
 $('types').innerHTML=keys.map(function(x){return '<a'+(x===k?' class="on"':'')+' href="#'+encodeURIComponent(x)+'">'+esc(gname(x))+'</a>'}).join('');
 var list=k?merge(k,s.g[k],q):[];
 $('out').innerHTML=list.length?'<h2>'+esc(gname(k))+'</h2><div class="tg-g">'+list.map(function(m){return card(s.home,k,m)}).join('')+'</div>':'<p>Tag tidak ditemukan.</p>'}
fetch('/data/tag-info.json').then(function(r){return r.ok?r.json():{}}).catch(function(){return {}}).then(function(d){TI=d&&typeof d==='object'?d:{}}).then(function(){return Promise.all(SRC.map(function(s){return fetch('/data/'+s[1]).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){return {name:s[0],home:s[2],g:collect(d)}}).catch(function(){return null})}))}).then(function(a){
 sets=a.filter(function(s){return s&&Object.keys(s.g).length});
 sets.forEach(function(s,i){var b=document.createElement('button');b.type='button';b.textContent=s.name;b.onclick=function(){cur=i;draw()};$('tabs').appendChild(b)});
 $('tq').oninput=draw;
 function go(){var w=only(),i=sets.findIndex(function(s){return has(s,w)});if(i>-1&&!(sets[cur]&&has(sets[cur],w)))cur=i;draw()}
 window.addEventListener('hashchange',go);go()});
})();
