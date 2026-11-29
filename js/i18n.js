/* Pilihan bahasa Indonesia / English untuk index.html.
   Teks bawaan situs berbahasa Indonesia; saat memilih EN, teks yang ada di kamus di bawah (juga yang dibuat
   belakangan oleh JS) diganti ke Inggris. Pilihan disimpan di localStorage ("apf-ui-lang").
   Tambah terjemahan: tambahkan pasangan  'teks Indonesia':'English text'  ke D (cocok persis), atau aturan baru ke R (regex). */
(function(){
 var D={
  'Postingan Terakhir':'Latest Posts','Semua Postingan':'All Posts','Lihat semua':'View all','Manga Terbaru':'Latest Manga','Manhwa Terbaru':'Latest Manhwa','Channel':'Channels',
  'Trending':'Trending','Memuat…':'Loading…','Tidak ada artikel.':'No articles.','Read more':'Read more',
  'Cari artikel…':'Search articles…','Cari':'Search','Menu topik':'Topics menu','Ganti tampilan':'Change view',
  'Sebelumnya':'Previous','Berikutnya':'Next','Ikuti Kami':'Follow Us','Dukung Kami':'Support Us',
  'Traktir di Trakteer':'Treat us on Trakteer','Donate kami disini':'Donate here','Tutup':'Close','Buka':'Open','Semua':'All',
  'Ruang iklan tersedia · hubungi kami':'Ad space available · contact us','Halaman':'Pages','Simpanan':'Saved','Favorit':'Favorites',
  /* halaman channel / tag (kartu info dari data/tag-info.json) */
  'Beranda':'Home','Selengkapnya':'Show more','Tampilkan lebih sedikit':'Show less','Lihat semua komentar':'View all comments','Semua artikel':'All articles',
  'Negara':'Country','Bergabung pada':'Joined','Tanggal bergabung':'Joined','Tanggal lahir':'Birthday','Ulang tahun':'Birthday','Usia':'Age','Umur':'Age','Tinggi':'Height','Tinggi badan':'Height',
  'Agensi':'Agency','Generasi':'Generation','Bahasa':'Language','Platform':'Platform','Pekerjaan':'Occupation','Asal':'Origin','Domisili':'Residence','Jenis kelamin':'Gender','Status':'Status',
  'tag membership':'membership tag','Tag membership':'Membership tag','Tag':'Tag','Kategori':'Category','Genre':'Genre','Artis':'Artist','Penerbit':'Publisher','Pengembang':'Developer',
  'Cara Download':'How to Download','Cara download':'How to Download','Unduh':'Download','Unggah':'Upload',
  'Jepang':'Japan','Amerika Serikat':'United States','Korea Selatan':'South Korea','Korea':'Korea','Inggris':'United Kingdom','Britania Raya':'United Kingdom','Tiongkok':'China','Cina':'China','Kanada':'Canada',
  'Jerman':'Germany','Prancis':'France','Brasil':'Brazil','Meksiko':'Mexico','Filipina':'Philippines','Singapura':'Singapore','Rusia':'Russia','Spanyol':'Spain','Italia':'Italy','Belanda':'Netherlands'
 };
 var R=[[/\b1 komentar\b/g,'1 comment'],[/\b(\d+) komentar\b/g,'$1 comments'],[/\b1 post\b/g,'1 post'],[/\b(\d+) post\b/g,'$1 posts'],
  [/^post (.+)$/,'posted $1'],
  [/^(\d{1,2}) (Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Agt|Sep|Okt|Nov|Des) (\d{4})$/,function(m,d,mo,y){var M={Mei:'May',Agu:'Aug',Agt:'Aug',Okt:'Oct',Des:'Dec'};return (M[mo]||mo)+' '+(+d)+', '+y}],[/\bTerakhir: /g,'Latest: '],[/\b(\d+) ch\b/g,'$1 ch']];
 var lang='id';try{lang=localStorage.getItem('apf-ui-lang')==='en'?'en':'id'}catch(e){}
 function tr(t){var e=D[t];if(e!==undefined)return e;var o=t;R.forEach(function(r){o=o.replace(r[0],r[1])});return o}
 var tn=new WeakMap(),at=new WeakMap(),ATTR=['placeholder','aria-label','title'],busy=false;
 function text(n){
  var v=n.nodeValue,r=tn.get(n);
  if(r&&v!==r.s)r=null;               /* diubah JS lain: anggap teks baru */
  var o=r?r.o:v,t=o.trim();
  if(!t){return}
  var want=lang==='en'?o.replace(t,tr(t)):o;
  if(want!==v){n.nodeValue=want;tn.set(n,{o:o,s:want})}else if(r)tn.set(n,{o:o,s:want})}
 function attrs(el){
  ATTR.forEach(function(a){var v=el.getAttribute&&el.getAttribute(a);if(v==null)return;
   var m=at.get(el)||{},r=m[a];if(r&&v!==r.s)r=null;
   var o=r?r.o:v,want=lang==='en'?tr(o.trim()):o;
   if(want!==v){el.setAttribute(a,want);m[a]={o:o,s:want};at.set(el,m)}})}
 function walk(root){
  if(!root)return;
  if(root.nodeType===3){if(root.parentNode&&!/^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(root.parentNode.nodeName))text(root);return}
  if(root.nodeType!==1||/^(SCRIPT|STYLE|IFRAME)$/.test(root.nodeName))return;
  attrs(root);
  var w=document.createTreeWalker(root,5,null),n;
  while((n=w.nextNode())){
   if(n.nodeType===3){if(!/^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(n.parentNode.nodeName))text(n)}
   else if(/^(SCRIPT|STYLE|IFRAME)$/.test(n.nodeName)){}
   else attrs(n)}}
 function apply(){busy=true;try{walk(document.body)}finally{busy=false}
  document.documentElement.lang=lang;
  [].forEach.call(document.querySelectorAll('#lang button'),function(b){var on=b.getAttribute('data-l')===lang;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')})}
 var q=[],sched=false;
 function flush(){sched=false;var a=q;q=[];busy=true;try{a.forEach(function(n){if(document.contains(n))walk(n)})}finally{busy=false}obs.takeRecords()}
 var obs=new MutationObserver(function(ms){if(busy)return;
  ms.forEach(function(m){if(m.type==='childList')[].forEach.call(m.addedNodes,function(n){q.push(n)});else q.push(m.target)});
  if(q.length&&!sched){sched=true;requestAnimationFrame(flush)}});
 function setLang(l){lang=l==='en'?'en':'id';try{localStorage.setItem('apf-ui-lang',lang)}catch(e){}apply()}
 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#lang button');if(b){e.preventDefault();setLang(b.getAttribute('data-l'))}});
 apply();
 obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
})();
