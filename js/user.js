/* Halaman profil publik (/user/<id>). Nama, foto & tanggal daftar dari fungsi public_profile (tools/public-profile.sql). */
(function(){
var C=window.APF_CONFIG||{},$=function(i){return document.getElementById(i)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var id=decodeURIComponent(location.pathname.split('/').filter(Boolean).pop()||'');
function fail(t){$('nm').textContent='Profil tidak ditemukan';$('list').innerHTML='<div class="up-e">'+t+'</div>'}
if(!/^[0-9a-f-]{36}$/i.test(id))return fail('Alamat profil tidak valid.');
if(!window.supabase||!C.supabaseUrl)return fail('Layanan sedang tidak tersedia.');
var sb=window.supabase.createClient(C.supabaseUrl,C.supabaseAnonKey);
function link(slug){var m=/^([kcf])--(.+)$/.exec(slug||'');return m?'/'+m[1]+'/'+encodeURIComponent(m[2]):'/g/'+encodeURIComponent(slug||'')}
/* Daftar kunci post yang masih ada, per jenis. Jika file datanya gagal dimuat, jenis itu tidak disaring. */
function keys(file,pre){return fetch('/data/'+file).then(function(x){if(!x.ok)throw 0;return x.json()}).then(function(d){
  var s={};(Array.isArray(d)?d:(d&&d.posts)||[]).forEach(function(p){if(p)s[pre+String(p.slug||String(p.title||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')).toLowerCase()]=1});
  return {pre:pre,s:s}}).catch(function(){return {pre:pre,s:null}})}
var posts=Promise.all([keys('posts.json',''),keys('comic.json','k--'),keys('channel.json','c--'),keys('font.json','f--')]);
function exists(sets,slug){slug=String(slug||'');var m=/^[kcf]--/.exec(slug),pre=m?m[0]:'';
  return sets.some(function(t){return t.pre===pre&&(!t.s||t.s[slug]===1)})}
function day(d){return new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}
Promise.all([
 sb.rpc('public_profile',{uid:id}),
 sb.from('comments_live').select('id,post_slug,author_name,avatar_url,body,spoiler,created_at',{count:'exact'}).eq('user_id',id).order('created_at',{ascending:false}).limit(100),
 posts
]).then(function(r){
 var p=(r[0].data||[])[0],list=r[1].data||[],last=list[0]||{};
 if(!p&&!list.length)return fail('Pengguna ini tidak ada.');
 var name=(p&&p.name)||last.author_name||'Pengguna',av=(p&&p.avatar)||last.avatar_url||'',total=r[1].count||list.length;
 $('nm').textContent=name;document.title=name+' — All Pirate File';
 if(/^https:\/\//.test(av)){$('av').style.backgroundImage='url('+JSON.stringify(av)+')';$('av').textContent=''}
 else $('av').textContent=(Array.from(name)[0]||'?').toUpperCase();
 if(p&&p.joined)$('since').textContent='Member sejak '+new Date(p.joined).toLocaleDateString('id-ID',{month:'long',year:'numeric'});
 var shown=list.filter(function(c){return exists(r[2],c.post_slug)});
 $('list').innerHTML=shown.length?shown.slice(0,10).map(function(c){
  return '<a class="up-c" href="'+link(c.post_slug)+'"><small>'+day(c.created_at)+' · '+esc(String(c.post_slug).replace(/^[kc]--/,''))+'</small>'+esc(c.spoiler?'(Komentar spoiler)':c.body||'(Gambar)')+'</a>'}).join(''):'<div class="up-e">Belum ada komentar.</div>';
 var ids=list.map(function(c){return c.id});
 return (ids.length?sb.from('comment_like_counts').select('total').in('comment_id',ids):Promise.resolve({data:[]})).then(function(x){
  var likes=(x.data||[]).reduce(function(a,b){return a+(b.total||0)},0),xp=total*10+likes*5,lv=Math.floor(xp/100);
  $('cm').textContent=total;$('lk').textContent=likes;$('xp').textContent=xp;
  $('lv').textContent='Level '+lv;$('bar').style.width=(xp%100)+'%';$('next').textContent=(100-xp%100)+' XP lagi ke level '+(lv+1);
  var B=[['Pemula','1 komentar',total>=1],['Aktif','10 komentar',total>=10],['Cerewet','50 komentar',total>=50],['Legenda','100 komentar',total>=100],['Disukai','10 like',likes>=10],['Populer','50 like',likes>=50]];
  $('bn').textContent=B.filter(function(b){return b[2]}).length+'/'+B.length;
  $('bd').innerHTML=B.map(function(b){return '<div'+(b[2]?' class="on"':'')+'><b>'+b[0]+'</b>'+b[1]+'</div>'}).join('');
 });
}).catch(function(){fail('Gagal memuat profil. Coba lagi nanti.')});
})();
