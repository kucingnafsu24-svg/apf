#!/usr/bin/env python3
"""
Memisahkan data situs menjadi tiga file:
    data/posts.json    -> post biasa
    data/comic.json    -> manga / komik
    data/channel.json  -> post channel VTuber / YouTuber

Pakai (dari folder proyek):
    python tools/split-data.py                  # membaca data/posts.json
    python tools/split-data.py path/posts.json  # atau tentukan file sendiri
    python tools/split-data.py --dry            # hanya hitung, tidak menulis file
    python tools/split-data.py --out hasil/     # tulis hasilnya ke folder lain

Aturan:
  channel : punya tag grup vtubers / vtuber / youtubers / youtuber (berisi nama channel), ATAU
            kategori/label Vtubers, Vtuber, Youtubers, Youtuber, Youtube Membership
  manga   : tag, grup tag, atau label Manga / Komik / Comic
Ubah daftar dengan --channel-types "A,B" atau --comic-types "A,B".

Aman dijalankan: posts.json asli disalin dulu ke posts.backup.json (tidak ditimpa bila sudah ada).
Bila comic.json / channel.json sudah ada, entri baru ditambahkan (slug yang sama dilewati), bukan ditimpa.
"""
import argparse, json, os, re, shutil, sys

ap = argparse.ArgumentParser()
ap.add_argument('src', nargs='?', default='data/posts.json')
ap.add_argument('--out', default=None, help='folder hasil (bawaan: folder file sumber)')
ap.add_argument('--comic-types', default='Manga,Komik,Comic')
ap.add_argument('--channel-types', default='Vtubers,Vtuber,Youtubers,Youtuber,Youtube Membership')
ap.add_argument('--dry', action='store_true')
a = ap.parse_args()

low = lambda s: str(s).strip().lower()
comic_t = {low(t) for t in a.comic_types.split(',') if t.strip()}
chan_t = {low(t) for t in a.channel_types.split(',') if t.strip()}
CH_GROUP = re.compile(r'^(vtubers?|youtubers?)$', re.I)

with open(a.src, encoding='utf-8-sig') as f:
    raw = json.load(f)
wrapped = isinstance(raw, dict) and isinstance(raw.get('posts'), list)
items = raw['posts'] if wrapped else raw
if not isinstance(items, list):
    sys.exit('Format tidak dikenal: posts.json harus berupa daftar [ ... ] atau {"posts":[ ... ]}')

def as_list(v):
    return v if isinstance(v, list) else ([] if v is None else [v])

def all_values(x):
    out = []
    t = x.get('tags')
    if isinstance(t, dict):
        for k, v in t.items():
            out.append(str(k)); out += [str(i) for i in as_list(v)]
    out += [str(l) for l in as_list(x.get('labels'))]
    return out

def is_comic(x):
    return isinstance(x, dict) and any(low(v) in comic_t for v in all_values(x))

def is_channel(x):
    if not isinstance(x, dict):
        return False
    t = x.get('tags')
    if isinstance(t, dict):
        for k, v in t.items():
            if CH_GROUP.match(k.strip()) and any(str(i).strip() for i in as_list(v)):
                return True
    return any(low(v) in chan_t for v in all_values(x))

posts, comics, chans = [], [], []
for x in items:
    (comics if is_comic(x) else chans if is_channel(x) else posts).append(x)

slug = lambda x: low(x.get('slug') or x.get('title', ''))
print('Total entri      : %d' % len(items))
print('Post biasa       : %d' % len(posts))
print('Manga / komik    : %d' % len(comics))
print('Post channel     : %d' % len(chans))
seen = {}
for name, lst in (('post', posts), ('komik', comics), ('channel', chans)):
    for x in lst:
        seen.setdefault(slug(x), []).append(name)
dup = {s: n for s, n in seen.items() if len(n) > 1}
if dup:
    print('\nPERINGATAN: slug sama di lebih dari satu data (komentar/simpanan akan tercampur):')
    for s, n in dup.items(): print('  -', s, n)
if a.dry:
    sys.exit(0)

out = a.out or os.path.dirname(os.path.abspath(a.src))
os.makedirs(out, exist_ok=True)
src_abs = os.path.abspath(a.src)
# cadangan hanya perlu bila hasil menimpa file sumber (tanpa --out)
if os.path.abspath(out) == os.path.dirname(src_abs):
    bak = os.path.join(out, 'posts.backup.json')
    if not os.path.exists(bak):
        shutil.copyfile(a.src, bak)

def write(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(json.dumps(data, ensure_ascii=False, indent=2) + '\n')

def merge(path, new):
    old = []
    if os.path.exists(path):
        with open(path, encoding='utf-8-sig') as f:
            old = json.load(f)
        old = old['posts'] if isinstance(old, dict) and 'posts' in old else old
    have = {slug(x) for x in old if isinstance(x, dict)}
    return old + [x for x in new if slug(x) not in have]

write(os.path.join(out, 'posts.json'), {**raw, 'posts': posts} if wrapped else posts)
if chans:
    write(os.path.join(out, 'channel.json'), merge(os.path.join(out, 'channel.json'), chans))
if comics:
    write(os.path.join(out, 'comic.json'), merge(os.path.join(out, 'comic.json'), comics))
print('\nSelesai. File ditulis di: %s' % out)
