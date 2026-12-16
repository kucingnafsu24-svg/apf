/* Mode situs. Data dipisah menjadi tiga file:
   - post biasa : daftar di /            data/posts.json    baca di /g/slug
   - manga      : daftar di /manga       data/comic.json    baca di /k/slug
   - font       : daftar di /font        data/font.json     baca di /f/slug
   - channel    : daftar di /c           data/channel.json  baca di /c/slug
                  (post VTuber / YouTuber; halaman channel di /vtubers/Nama dan /youtubers/Nama, daftar channel di /channels) */
window.APF_MODE = (function () {
  var d = location.pathname;
  try { d = decodeURIComponent(d); } catch (e) {}
  d = d.toLowerCase();
  var m = 'post';
  if (/^\/(manga|k)(\/|$)/.test(d)) m = 'comic';
  else if (/^\/(font|f)(\/|$)/.test(d)) m = 'font';
  else if (/^\/(anime|a)(\/|$)/.test(d)) m = 'anime';
  else if (/^\/(c|vtubers?|youtubers?)(\/|$)/.test(d) || /^\/category\/(vtubers?|youtubers?|youtube[ -]membership)\/?$/.test(d)) m = 'channel';
  var T = {
    post: { data: '/data/posts.json', base: '/g/', home: '/' },
    comic: { data: '/data/comic.json', base: '/k/', home: '/manga' },
    channel: { data: '/data/channel.json', base: '/c/', home: '/c' },
    font: { data: '/data/font.json', base: '/f/', home: '/font' },
    anime: { data: '/data/anime.json', base: '/a/', home: '/anime' }
  }[m];
  return { mode: m, comic: m === 'comic', channel: m === 'channel' || m === 'anime', anime: m === 'anime', font: m === 'font', data: T.data, base: T.base, home: T.home };
})();

// Isi dari Supabase: Project Settings -> API (Project URL & anon public key)
window.APF_CONFIG = {
  supabaseUrl: window.location.origin + '/sb',
  supabaseAnonKey: 'sb_publishable_ZTfhKAi7rYz4jJFTpHq38w_LsngGKhy',
    providers: ['discord'],
  // Jenis post: post yang punya category/tag/label ini otomatis memakai tampilan Video (khusus YouTuber/VTuber, dan hanya bila post punya video) atau Komik (huruf besar/kecil bebas).
  postTypes: { video: ['Vtubers','Vtuber','Youtuber','Youtubers','Youtube Membership'], comic: ['Manga','Komik','Comic'] },
  // Pendaftaran email hanya boleh dari domain berikut. Kosongkan ([]) untuk mengizinkan semua domain.
  allowedEmailDomains: ['gmail.com','googlemail.com','yahoo.com','yahoo.co.id','ymail.com','proton.me','protonmail.com','pm.me','outlook.com','hotmail.com','live.com','icloud.com'],
  videoTitle: 'Streaming', // judul bagian video di semua artikel (bisa ditimpa per artikel lewat "videoTitle" di posts.json)
  audioTitle: 'Audio', // judul bagian audio (bisa ditimpa per artikel lewat "audioTitle" di posts.json)
  authors: { 'Admin': '/images/admin.webp' },
  // Foto channel di pilihan channel (halaman VTuber / YouTuber). Nama harus sama dengan nilai tag vtubers / youtubers di posts.json.
  // Channel yang tidak diisi tampil dengan huruf awalnya. Hapus tanda // di depan baris untuk memakainya.
  channels: {
    // 'Mori Calliope': '/images/channel/mori-calliope.webp',
    // 'Gawr Gura': '/images/channel/gawr-gura.webp'
  }
};

/* Perlindungan ringan khusus bagian komik (/manga dan /k/...): mempersulit simpan gambar, drag, klik kanan, cetak, dan pintasan simpan.
   Catatan: tidak ada cara menghalangi screenshot atau perekam layar dari sisi situs; ini hanya pencegah untuk pengunjung biasa. */
(function () {
  if (!window.APF_MODE || !window.APF_MODE.comic) return;
  var st = document.createElement('style');
  st.textContent = 'body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    'img{-webkit-user-drag:none;user-drag:none;-webkit-touch-callout:none}' +
    '@media print{html,body{display:none!important}}';
  document.head.appendChild(st);
  var stop = function (e) { e.preventDefault(); };
  document.addEventListener('contextmenu', stop);
  document.addEventListener('dragstart', stop);
  document.addEventListener('copy', stop);
  document.addEventListener('cut', stop);
  document.addEventListener('keydown', function (e) {
    var k = String(e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p' || k === 'u' || k === 'c')) e.preventDefault();
    if (e.key === 'PrintScreen') { try { navigator.clipboard.writeText(''); } catch (x) {} }
  });
})();

/* Kunci komentar & reaksi dipisah per jenis halaman. /g/ tetap slug polos (komentar lama aman),
   yang lain diberi awalan: /c/x -> c--x, /k/x -> k--x, /f/x -> f--x */
window.APF_CKEY = function (slug) {
  var base = (window.APF_MODE || {}).base || '/g/';
  var s = String(slug || '').toLowerCase();
  return s && base !== '/g/' ? base.replace(/\//g, '') + '--' + s : s;
};
