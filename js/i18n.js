/* Pilihan bahasa Indonesia / English untuk index.html.
   Teks bawaan situs berbahasa Indonesia; saat memilih EN, teks yang ada di kamus di bawah (juga yang dibuat
   belakangan oleh JS) diganti ke Inggris. Pilihan disimpan di localStorage ("apf-ui-lang").
   Tambah terjemahan: tambahkan pasangan  'teks Indonesia':'English text'  ke D (cocok persis), atau aturan baru ke R (regex). */
(function(){
 var D={
  'Postingan Terakhir':'Latest Posts','Semua Postingan':'All Posts','Lihat semua':'View all','Manga Terbaru':'Latest Manga','Manhwa Terbaru':'Latest Manhwa','Channel':'Channels',
  'Trending':'Trending','Mungkin maksud Anda:':'Did you mean:','Memuat…':'Loading…','Tidak ada artikel.':'No articles.','Read more':'Read more',
  'Cari artikel…':'Search articles…','Cari':'Search','Menu topik':'Topics menu','Ganti tampilan':'Change view',
  'Sebelumnya':'Previous','Halaman pertama':'First page','Halaman terakhir':'Last page','Berikutnya':'Next','Ikuti Kami':'Follow Us','Dukung Kami':'Support Us',
  'Tersimpan':'Saved','Lanjut baca':'Continue reading','Hapus riwayat':'Clear history','Lanjutkan':'Continue','Edit profil':'Edit profile','Keluar':'Sign out','Profil Saya':'My Profile','Riwayat Baca':'Reading History','Belum login':'Not signed in','Postingan tersimpan':'Saved posts','Artist favorit':'Favorite artists','Tersimpan & favorit':'Saved & favorites','Simpan':'Save','Topik':'Topics',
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
 /* TAG / label / topik, dua arah: ['English','Indonesia'].
    Mode EN -> tampil bentuk Inggris, mode ID -> tampil bentuk Indonesia (huruf besar-kecil tidak berpengaruh).
    Tambah tag baru dengan satu baris pasangan; tag yang sama di kedua bahasa tidak perlu ditulis. */
 var TAGS=[['Art','Gambar'],['Animation','Animasi'],['2d animation','Animasi 2D'],['3d animation','Animasi 3D'],['Livestream','Siaran Langsung'],
  ['YouTube Membership','Langganan YouTube'],['Original Soundtrack','Soundtrack Asli'],['Cspfile','Cspfile'],['Comics','Komik'],['Others','Lainnya'],
  ['General','Umum'],
  /* dari data/channel.json: grup Language & Category, serta tag */
  ['Indonesian','Bahasa Indonesia'],['Japanese','Bahasa Jepang'],['English','Bahasa Inggris'],['Membership','Keanggotaan'],['Music','Musik'],['Course','Kursus'],['Free talk','Bincang Bebas'],['freetalk','Bincang Bebas'],
['Images','Gambar'],['Tools','Alat'],['Games','Permainan'],['Guide','Panduan'],['Files','Berkas'],['Tutorial','Tutorial'],
  /* nama grup tag */
  ['Language','Bahasa'],['Category','Kategori'],['Parody','Parodi'],['Character','Karakter'],['Artist','Artis'],['Developer','Pengembang'],['Publisher','Penerbit'],['Software','Perangkat Lunak'],['Year','Tahun'],['Modder','Modder'],
  /* kategori */
  ['Update Maplestar','Pembaruan Maplestar'],['WIP','Dalam Pengerjaan'],['Videopack','Paket Video'],['Photopack','Paket Foto'],['Alpha Test Ver','Versi Alpha Test'],['Alpha Test','Uji Alpha'],['Full realese','Rilis Penuh'],['Ost Game','OST Game'],
  ['Drawing','Menggambar'],['Download','Unduh'],['Shortlink','Tautan Pendek'],
  /* bahasa */
  ['Textless','Tanpa Teks'],['Spanish','Bahasa Spanyol'],
  /* parodi */
  ['Original','Orisinal'],
  /* tag umum: rambut, mata, busana, dll. */
  ['long hair','rambut panjang'],['short hair','rambut pendek'],['very long hair','rambut sangat panjang'],['yellow hair','rambut kuning'],['white hair','rambut putih'],['purple hair','rambut ungu'],['red hair','rambut merah'],
  ['blue hair','rambut biru'],['brown hair','rambut cokelat'],['green hair','rambut hijau'],['black hair','rambut hitam'],['pink hair','rambut merah muda'],['gray hair','rambut abu-abu'],['orange hair','rambut oranye'],
  ['blue eyes','mata biru'],['yellow eyes','mata kuning'],['green eyes','mata hijau'],['red eyes','mata merah'],['purple eyes','mata ungu'],['black eyes','mata hitam'],['orange eyes','mata oranye'],
  ['ponytail','kuncir kuda'],['ponytails','kuncir kuda'],['side ponytail','kuncir samping'],['twintails','kuncir dua'],['twintail','kuncir dua'],['glasses','kacamata'],['ribbon','pita'],['hat','topi'],['headband','bando'],
  ['swimsuit','baju renang'],['stockings','stoking'],['stocking','stoking'],['jacket','jaket'],['dress','gaun'],['apron','celemek'],['coat','mantel'],['bracelet','gelang'],['belt','sabuk'],['makeup','riasan'],
  ['smile','senyum'],['horn','tanduk'],['horns','tanduk'],['tail','ekor'],['tails','ekor'],['nun','biarawati'],['tattoo','tato'],['pajamas','piyama'],['cute','imut'],['fish','ikan'],['onsen','pemandian air panas'],
  ['bedtime','waktu tidur'],['filming','pengambilan gambar'],['uncensored','tanpa sensor'],['Oldman','pria tua'],['adventure','petualangan'],['simulation','simulasi'],['female protagonist','protagonis perempuan'],
  ['male mc','MC laki-laki'],['female mc','MC perempuan'],['love','cinta'],['elf','elf'], ['big penis','penis besar'],['pregnant','hamil'], ['impregnation','menghamili'], ['big breast','payudara besar'], ['big oppai','oppai yg besar'],],TI={};
 TAGS.forEach(function(p){if(p[0]!==p[1]){D[p[1]]=p[0];TI[p[0].toLowerCase()]=p[1]}});
 var DL={};Object.keys(D).forEach(function(k){DL[k.toLowerCase()]=D[k]});
 /* Jepang: kunci = teks Indonesia di atas; yang belum ada di sini jatuh ke bahasa Inggris. Tambah baris sesukamu. */
 var JA={'Postingan Terakhir':'最新の投稿','Semua Postingan':'すべての投稿','Lihat semua':'すべて見る','Manga Terbaru':'最新のマンガ','Cari artikel…':'記事を検索…','Cari':'検索','Sebelumnya':'前へ','Berikutnya':'次へ','Ikuti Kami':'フォローする','Dukung Kami':'サポート','Tersimpan':'保存済み','Lanjut baca':'続きを読む','Hapus riwayat':'履歴を削除','Lanjutkan':'続ける','Edit profil':'プロフィール編集','Keluar':'ログアウト','Profil Saya':'マイプロフィール','Riwayat Baca':'閲覧履歴','Belum login':'未ログイン','Tutup':'閉じる','Buka':'開く','Semua':'すべて','Beranda':'ホーム','Selengkapnya':'もっと見る','Tampilkan lebih sedikit':'閉じる','Semua artikel':'すべての記事','Kategori':'カテゴリ','Artis':'アーティスト','Penerbit':'出版社','Pengembang':'開発元','Unduh':'ダウンロード','Memuat…':'読み込み中…','Tidak ada artikel.':'記事がありません。','Read more':'続きを読む','Favorit':'お気に入り','Bahasa':'言語','Negara':'国','Tanggal lahir':'誕生日','Ulang tahun':'誕生日','Jepang':'日本','Channel':'チャンネル','Trending':'トレンド'};
 function trJ(t){var e=JA[t];return e!==undefined?e:tr(t)}
 function trL(t){return lang==='en'?tr(t):lang==='ja'?trJ(t):trI(t)}
 function trI(t){var e=TI[t.toLowerCase()];return e===undefined?t:e}
 var R=[[/\b1 komentar\b/g,'1 comment'],[/\b(\d+) komentar\b/g,'$1 comments'],[/\b1 post\b/g,'1 post'],[/\b(\d+) post\b/g,'$1 posts'],
  [/^post (.+)$/,'posted $1'],
  [/^(\d{1,2}) (Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Agt|Sep|Okt|Nov|Des) (\d{4})$/,function(m,d,mo,y){var M={Mei:'May',Agu:'Aug',Agt:'Aug',Okt:'Oct',Des:'Dec'};return (M[mo]||mo)+' '+(+d)+', '+y}],[/\bTerakhir: /g,'Latest: '],[/\b(\d+) ch\b/g,'$1 ch']];
 /* pasang tombol ID/EN di header bila halaman belum punya (supaya ada di semua halaman) */
 (function(){var tl=document.querySelector('header .tools,.tools');if(!tl||document.getElementById('lang'))return;
  var d=document.createElement('div');d.className='lang';d.id='lang';d.setAttribute('role','group');d.setAttribute('aria-label','Bahasa');
  d.innerHTML='<button type="button" data-l="id" class="on" aria-pressed="true">ID</button><button type="button" data-l="en" aria-pressed="false">EN</button>';
  tl.insertBefore(d,tl.firstChild)})();
 var lang='id';try{var sl=localStorage.getItem('apf-ui-lang');lang=sl==='en'||sl==='ja'?sl:'id'}catch(e){}
 /* tombol JA ditambahkan di samping ID/EN */
 (function(){var d=document.getElementById('lang');if(!d||d.querySelector('[data-l="ja"]'))return;var b=document.createElement('button');b.type='button';b.setAttribute('data-l','ja');b.setAttribute('aria-pressed','false');b.textContent='JA';d.appendChild(b)})();
 function tr(t){var e=D[t];if(e===undefined)e=DL[t.toLowerCase()];if(e!==undefined)return e;var o=t;R.forEach(function(r){o=o.replace(r[0],r[1])});return o}
 var tn=new WeakMap(),at=new WeakMap(),ATTR=['placeholder','aria-label','title'],busy=false;
 function text(n){
  var v=n.nodeValue,r=tn.get(n);
  if(r&&v!==r.s)r=null;               /* diubah JS lain: anggap teks baru */
  var o=r?r.o:v,t=o.trim();
  if(!t){return}
  var want=o.replace(t,trL(t));
  if(want!==v){n.nodeValue=want;tn.set(n,{o:o,s:want})}else if(r)tn.set(n,{o:o,s:want})}
 function attrs(el){
  ATTR.forEach(function(a){var v=el.getAttribute&&el.getAttribute(a);if(v==null)return;
   var m=at.get(el)||{},r=m[a];if(r&&v!==r.s)r=null;
   var o=r?r.o:v,want=o.replace(o.trim(),trL(o.trim()));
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
 function setLang(l){var old=lang;lang=l==='en'||l==='ja'?l:'id';try{localStorage.setItem('apf-ui-lang',lang)}catch(e){}apply();
  /* post yang punya versi "en" di JSON: muat ulang agar judul & isinya ganti bahasa */
  if(old!==lang&&window.APF_HAS_EN)location.reload()}
 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#lang button');if(b){e.preventDefault();setLang(b.getAttribute('data-l'))}});
 apply();
 obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
})();
