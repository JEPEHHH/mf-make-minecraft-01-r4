# Sandcipher: catatan build untuk agent

Kamu sedang bikin entry buat bounty Make Minecraft punya make.fun. Ditulis pakai bahasa Indonesia
casual, istilah teknis English dibiarkan, karena memang begitu orang yang kamu kerjakan bicara. Baca
dulu sampai habis.

## Gamenya, satu halaman

Sandcipher itu glyph sandbox di dalam spire yang tersegel. Dua belas pilar berdiri di atas cracked bed,
tiap pilar menara bertingkat dari jenis bloknya sendiri, dan tiap pilar menyimpan satu oneicle. Blok yang
kamu taruh itu glyph: dia cuma bisa nempel di bawah cahaya langit, dan kolom glyph di runebook membaca
spell empat glyph sekaligus.

Twist-nya: **kamu cuma bisa dapat sesuatu dari puncak pilar, dan dusk selalu makan puncaknya.** Klik
kanan memutar satu blok dari kepala pilar masuk ke tangan; kalau spiralnya kena glyph, kepalanya harus
dibaca dulu. Matahari cuma bayar untuk body itu: gate di pilar hero kebuka hanya selama cell di atas
kepalamu masih kosong, jadi begitu kamu bangun di atas kepalamu sendiri, atau ninggalin tumpukan di
atasnya, gate-nya nutup dan semua oneicle yang kamu bawa nggak punya jalan pulang.

Duel keduanya lawan jam: dusk menggigit dua kepala tiap tiga belas detik, deretan pilar yang scarred itu
oneicle gratis di baliknya, dan kolom yang digali lewat scar-nya jatuh ke void buat selamanya.

## File, satu tugas jelas masing-masing

| file | tugas |
| --- | --- |
| `game/index.html` | halaman, canvas 1280x480, stylesheet, dan loader |
| `game/assets/block_*.png` | tiga material blok hasil render: basalt moss, kintsugi porcelain, terracotta kiln |
| `game/assets/char_kiln_automaton.png` | sprite walker |
| `game/assets/prop_*.png` | portal gate, spire crystal, glyph tablet, lantern bonsai |
| `game/assets/bg-*.png` | empat background plate; opsional, kalau nggak ada sky dilukis sendiri |
| `game/src/config.js` | ukuran, palette, tabel blok, tabel word, tuning jam, dan resep take |
| `game/src/random.js` | seeded random dan integer hash |
| `game/src/assets.js` | loader gambar, semua path relatif ke `game/assets` |
| `game/src/world.js` | pilar, ground cap, sky stack, gigitan dusk, dan kejatuhannya |
| `game/src/walker.js` | si walker: langkah, carry, jatuh, lompat |
| `game/src/spells.js` | pencocokan rune, kolom runebook, dan cast-nya |
| `game/src/goals.js` | gate dan oneicle yang pulang |
| `game/src/run.js` | state run, klik kiri/kanan, efek tiap word, satu step tetap |
| `game/src/modes.js` | lima nama layar |
| `game/src/shots.js` | resep empat take yang dipakai screenshot |
| `game/src/particles.js` | debu, spark, dan chips; semuanya seeded |
| `game/src/audio.js` | semua bunyi, dari oscillator |
| `game/src/paint/sky.js` | plated backdrop, langit, sun, clouds, skyline |
| `game/src/paint/blocks.js` | land cross-section, glyph, oneicle, gate, props, dusk arms |
| `game/src/paint/actors.js` | walker, lantern pool, carried block, caret |
| `game/src/paint/hud.js` | tally, jam, runebook, gate state, baris bantuan |
| `game/src/paint/cards.js` | kartu title, pause, win, lost |
| `game/src/paint/scene.js` | urutan satu frame |
| `game/src/main.js` | boot, load assets, input, loop step tetap, staging `?shot=` |

`game/vendor/` dan `*.min.js` nggak pernah muncul di teks dossier, jadi nama source harus jelasin
fungsinya: judge cuma baca nama file dan deklarasinya.

## Cara art-nya nyambung

Tiap gambar dimuat lewat `game/src/assets.js` dengan path relatif ke `game/assets`, jadi folder game bisa
di-serve dari root mana pun dan nggak ada request ke luar.

- Tiga `block_*.png` dipakai sebagai material tiap `STONE_KINDS`: slate ambil basalt moss, sand ambil
  kintsugi porcelain, clay ambil terracotta kiln. Teksturnya di-crop lewat margin transparan lalu
  ditimpa lid, seam, dan fleck yang sudah ada, jadi grid tetap terbaca.
- `char_kiln_automaton.png` jadi walker; flip horizontal ngikutin `facing`, shadow dan carried block
  tetap digambar.
- `prop_spire_crystal.png` jadi oneicle, di-crop ke bagian kristal atasnya saja.
- `prop_portal_gate.png` jadi arch gate di kepala hero; state buka/tutup tetap digambar sebagai frame
  dan lattice di atas walker supaya kebaca.
- `prop_glyph_tablet.png` dan `prop_lantern_bonsai.png` jadi scenery di permukaan, bukan bagian grid.
- `bg-1..4.png` ditempel cover-fit sebagai lapisan belakang per take: `title` -> `bg-1`, `play` ->
  `bg-2`, `word` -> `bg-3`, `gate` -> `bg-4`, lalu di-grade pakai palette dusk. Kalau plate-nya nggak
  ada, painter balik ke langit yang dilukis sendiri; boot nggak pernah gagal cuma karena file hilang.

## Aturan yang gigit

- Glyph cuma nempel kalau ada cahaya, dan glyph yang ditaruh lalu cell-nya jadi gelap di tengah udara
  bakal jatuh.
- Oneicle yang dipungut ninggalin lubang dan walker-nya ikut turun; gate cuma bayar untuk body, bukan
  oneicle yang nyangkut di tanah.
- Cell gate ada di kepala hero: naruh blok di atas kepalamu sendiri menutup satu-satunya jalan pulang.
- Dusk cuma ngasih apa yang berdiri di atas kuburan, jadi pilar nggak pernah di-strip gratis.

## Screenshot

Empat JPEG 1280x480 ke `screenshots/`, yang pertama menurut nama itu cover dan yang paling gede dilihat
judge. Stage pakai `?shot=` (`title`, `play`, `word`, `gate`) di seed 31, lalu tunggu
`window.__shotReady`. `shots.json` nyimpen query tiap file.

Kalau background plate belum ada di `game/assets`, screenshot tetap jadi dengan langit yang dilukis;
taruh `bg-1..4.png` lalu render ulang supaya plate-nya ikut.

## Hand in

    rm -rf out && MAKEFUN_OUTPUT_DIR=out node main.ts

Kontrak `main.ts` jangan diubah: dia tetap nulis `game/`, `screenshots/`, dan `dossier.json` ke output
folder, dan dua hand-in dari commit yang sama harus keluar byte yang sama.
