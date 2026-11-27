# Birthday Box · Tahap 1 🎁

Jadi ini scene 3D buatan Three.js: keranjang hadiah (hamper) warna rose gold yang terbuka, ada pita emas, alas dalamnya dari kardus kraft, dan enam barang kenangan yang ditata santai di dalamnya: boneka beruang, dua foto berbingkai, kartu ucapan, lilin, dan sebotol wine.

**Cara mainnya:**

- Klik salah satu barang, nanti barangnya maju ke kiri dan pesannya muncul di kanan.
- Seret barang yang kepilih buat muterin satu putaran penuh. Kalau dilepas, dia balik pelan-pelan lalu miring-miring santai lagi.
- Ada juga tulisan melayang "Happy Birthday Cilla" dan langit senja yang bergerak.

## Cara menjalankan di komputer

```sh
npm install
npm run dev
```

Habis itu buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

Semua objek 3D-nya dibuat langsung pakai kode Three.js, jadi nggak perlu download aset 3D apa pun. Soal file `.part` yang sempat dibagikan: itu ZIP yang nggak lengkap, jadi isinya nggak bisa dibuka dan nggak ada modelnya. Kalau nanti kamu nemu model `.glb` yang cocok, taruh aja di `public/models/`, nanti kita pakai di tahap berikutnya.

## Candle and invitation

Kalau lilin diklik, permintaannya (wish) langsung ke-download jadi file `my-birthday-wish.txt`. Pilihan “Yes, I’d love to” dan “Maybe later” pada wine hanya menampilkan konfirmasi di halaman; pilihan tersebut tidak meminta alamat email atau mengirim data.

## Jalankan versi mirip produksi

```sh
npm run build
npm start
```

Ini bakal menyajikan situs hasil build di `http://localhost:4173`.

## Mau ubah isi pesan?

Edit teks tiap barang di `src/config/content.js`. Dua foto yang dipakai sudah disimpan di `public/assets/photos/` dan langsung tampil di bingkainya.
# MbuyUltah
