# Maker Soal

Aplikasi belajar pribadi: unggah materi (PDF, Word, TXT, atau foto catatan), lalu dapatkan:

1. **Belajar bertahap**: materi dipecah menjadi peta topik. Setiap topik punya alur *Pahami → Hafalkan → Uji diri → Jelaskan ulang*, dengan status per topik (belum dipelajari, sedang dipelajari, dikuasai). Supaya tidak ada bagian yang terlewat, tersedia juga:
   - **Latihan topik lemah**: soal khusus dari topik yang skornya di bawah 80 atau kartunya sering lupa.
   - **Cek cakupan**: menunjukkan bagian materi yang belum punya soal atau kartu, lalu bisa membuatkan soal khusus untuk bagian itu.
2. **Ringkasan** + daftar istilah penting
3. **Soal latihan** (pilihan ganda, isian, esai) + kunci jawaban + pembahasan. Bisa dikerjakan langsung atau dicetak.
4. **Flashcard** dengan pengulangan berjarak (kartu sulit muncul lebih sering)
5. **Tanya materi**: chat yang hanya menjawab dari isi file
6. **Uji pemahaman (metode Feynman)**: jelaskan dengan kata-katamu, lalu AI menilai berdasarkan materi
7. **Latihan tanpa kuota**: acak ulang soal lama, cocokkan istilah, dan tebak istilah, tanpa memakai AI sama sekali
8. **Gambar → PDF** (di laptop): pilih folder mata kuliah yang berisi subfolder per modul (misalnya `Hukum Adat/Modul 1/…png`). Aplikasi lalu:
   - membaca tulisan tiap screenshot dengan OCR. Pilihan bawaan adalah **OCR lokal (Tesseract)**: gratis, tanpa kuota, berjalan di perangkatmu (±2–5 detik per halaman), dan sisa tampilan aplikasi pembaca seperti jam, baterai, dan "12/120" dibuang otomatis. Alternatifnya **OCR AI (Gemini)**: tabel lebih rapi, tetapi memakai kuota (8 gambar per panggilan),
   - membuat **satu PDF yang bisa dicari** (Ctrl+F) dengan bookmark per modul,
   - menyimpan tiap modul sebagai materi belajar.

   Jika kuota habis di tengah jalan, pilih folder yang sama besok, dan modul yang sudah selesai akan dilewati otomatis.
9. **Folder mata kuliah & Simulasi Ujian**: modul satu mata kuliah dikelompokkan dalam satu folder.
   - **Siapkan semua modul**: satu tombol, atau otomatis setelah Gambar → PDF, membuat ringkasan, peta materi, penjelasan tiap topik, flashcard, dan soal untuk seluruh folder, jadi tinggal dibaca dan dikerjakan. Proses bisa dihentikan, dan jika kuota habis bisa dilanjutkan besok; yang sudah siap tidak diulang.
   - Dari halaman folder juga bisa dibuat simulasi ujian:
   - soal campuran dari modul pilihan, dibagi rata per modul,
   - kunci jawaban baru terlihat setelah selesai, dengan pengatur waktu opsional,
   - nilai dirinci per modul, dengan tombol langsung ke modul yang perlu diulang,
   - latih ulang soal yang salah atau acak ulang tanpa kuota.

10. **Kisi-kisi BMP Universitas Terbuka**: unggah PDF Buku Materi Pokok utuh (misalnya `FSIH4105 - Hukum Pidana.pdf`). Aplikasi akan:
    - memecahnya otomatis menjadi folder berisi Modul 1–12,
    - membaca bagian kisi-kisi tiap modul **tanpa AI**: Capaian Pembelajaran, Rangkuman tiap Kegiatan Belajar, Latihan dan petunjuk jawabannya, serta Tes Formatif dengan kunci resminya.

    Kisi-kisi ini dipakai untuk:
    - tab **Kisi-kisi UT** di setiap modul, berisi Tes Formatif asli, latihan esai, dan tombol "Soal baru gaya UAS",
    - prioritas semua pembuatan AI (ringkasan, topik, kartu, soal), dengan gaya soal meniru Tes Formatif,
    - **Simulasi Ujian**: soal asli dapat dicampur dengan soal baru AI (30%, 50%), atau dipakai seluruhnya tanpa kuota.

    Modul hasil Gambar → PDF juga dibaca kisi-kisinya jika teks OCR-nya memuat bagian-bagian tersebut.

## Hemat kuota gratis

- **Banyak model Gemini bergiliran.** Di Pengaturan, centang beberapa model Gemini, misalnya Flash dan Flash-Lite dari beberapa generasi. Masing-masing punya kuota harian sendiri, dan jika satu habis, aplikasi otomatis pindah ke model berikutnya.
- **Penyedia cadangan (opsional, gratis):**
  - **Groq**: sekitar 1.000 permintaan/hari per model, tapi tidak kuat untuk materi besar.
  - **OpenRouter**: hanya model gratis, sekitar 50 permintaan/hari, tapi kuat untuk materi besar.

  Keduanya butuh akun dan API key sendiri. Mereka dipakai saat semua model Gemini habis, dan untuk tugas ringan agar kuota Gemini awet. OCR (membaca gambar) hanya memakai Gemini.
- **Hemat percobaan.** Jika suatu model menolak karena materi terlalu besar, aplikasi mengingatnya dan langsung melompatinya untuk permintaan sebesar itu. Jika key suatu penyedia ditolak, seluruh model penyedia itu dilewati.
- **Tugas ringan dulu ke model ringan.** Chat dan flashcard dicoba lebih dulu di Groq, lalu Gemini Flash-Lite. Soal, peta materi, dan penilaian memakai Gemini lebih dulu.
- **Panggilan digabung.** Saat unggah, ringkasan dan peta materi dibuat dalam 1 panggilan. Setiap topik (penjelasan, kartu, dan soal) juga dibuat dalam 1 panggilan, dan baru dibuat saat topik itu dibuka.
- **Penghitung pemakaian.** Jumlah permintaan per model hari ini terlihat di halaman utama dan Pengaturan. Kuota Gemini direset sekitar pukul 14.00–15.00 WIB, Groq & OpenRouter sekitar pukul 07.00 WIB.
- **Mode hemat.** Pemeriksaan ulang soal bisa dimatikan di Pengaturan, menghemat 1 panggilan per set soal (ketelitian sedikit turun).
- Review flashcard, mengerjakan ulang soal, latihan tanpa kuota, dan **OCR lokal di Gambar → PDF** tidak memakai AI.

## Bagaimana aplikasi menjaga hasil tetap benar

- AI diperintahkan **hanya memakai isi file**, tanpa pengetahuan luar.
- Setiap soal, kartu, dan istilah wajib menyertakan **kutipan persis** dari file. Aplikasi lalu **mengecek sendiri** apakah kutipan itu benar-benar ada:
  - hijau = terverifikasi (klik untuk melihat teks aslinya dengan sorotan)
  - kuning = hampir sama
  - merah = tidak ditemukan, cek manual
- Soal melewati **pemeriksaan ulang** oleh AI kedua. Soal yang ambigu atau memakai info luar dibuang, dan kunci yang salah diperbaiki.
- Flashcard yang sumbernya tidak ditemukan di file langsung dibuang.
- Menu "Teks hasil baca file" menampilkan persis teks yang dibaca AI, untuk memeriksa hasil OCR.

AI tetap bisa keliru, jadi tetap pakai nalar saat belajar. Label sumber memudahkan pengecekan.

---

## 1. Ambil API key Gemini (gratis, sekali saja)

1. Buka https://aistudio.google.com/apikey dan masuk dengan akun Google.
2. Klik **Create API key**, lalu salin key-nya.
3. Di aplikasi, klik ikon roda gigi, tempel key-nya, lalu klik **Cek & simpan**.

Kuota gratis Gemini (model Flash) cukup untuk pemakaian pribadi sehari-hari. Kalau muncul pesan "kuota habis", tunggu sebentar atau coba besok.
**Privasi:** pada kuota gratis, Google dapat memakai data yang dikirim untuk meningkatkan layanannya. Jangan unggah dokumen rahasia.

## 2. Online gratis permanen dengan GitHub Pages (bisa dibuka dari HP di mana saja)

1. Buat akun di https://github.com (gratis).
2. Klik **New repository**, beri nama `maker-soal`, pilih **Public**, lalu klik **Create repository**.
3. Klik **uploading an existing file**, seret **semua isi folder ini** (`index.html`, `style.css`, `sw.js`, `manifest.webmanifest`, `icon.svg`, folder `js` dan `vendor`), lalu klik **Commit changes**.
4. Buka **Settings → Pages**. Di "Branch" pilih `main` dan folder `/ (root)`, lalu klik **Save**.
5. Tunggu 1–2 menit. Aplikasi bisa dibuka di `https://NAMA-AKUN-KAMU.github.io/maker-soal/`.

Di HP, buka alamat itu di Chrome, lalu pilih menu **⋮ → Tambahkan ke layar utama** supaya tampil seperti aplikasi biasa.

> Kode aplikasi bersifat publik, tetapi **API key dan materimu tidak ikut tersimpan di GitHub**. Keduanya hanya ada di browser perangkatmu.

## 3. Menjalankan di komputer sendiri (opsional)

Buka terminal di folder ini, lalu jalankan:

```bash
python -m http.server 8080
```

Buka http://localhost:8080 di browser.

## Catatan penting soal data

- Materi, soal, dan kemajuan flashcard tersimpan **di browser masing-masing perangkat**. Data di laptop dan HP terpisah.
- Pakai **Ekspor data** secara berkala sebagai cadangan, dan **Impor data** untuk memindahkan data ke perangkat lain.
- Menghapus data/riwayat browser akan menghapus data aplikasi, jadi ekspor dulu.

## Batasan

- **Modul panjang (ratusan halaman) didukung penuh.** Semua halaman disimpan. Ringkasan dan peta materi dibuat per bagian (±130–200 ribu karakter per bagian) lalu digabung. Contoh: modul 200 halaman ≈ 3–4 panggilan AI saat diunggah. Satu modul UT dipecah menjadi ±6–8 topik; membuka satu topik sekaligus menyiapkan 2 topik berikutnya (±2 panggilan AI per 3 topik, sudah termasuk pemeriksaan ulang soal).
- Untuk modul panjang:
  - Soal dan flashcard bisa diambil dari **seluruh materi** (dipilih otomatis dan tersebar, diutamakan bagian yang belum tercakup), **satu topik**, atau **rentang halaman**.
  - Chat dan uji pemahaman hanya mengirim **halaman yang paling relevan** dengan pertanyaan, jadi tetap hemat kuota.
- PDF hasil scan dibaca dengan OCR AI per 8 halaman per panggilan, tanpa batas ukuran file. Modul scan 100 halaman ≈ 13 panggilan OCR, jadi sebaiknya diunggah saat kuota harian masih banyak.
- Foto catatan (JPG/PNG): maksimal 18 MB per unggahan.
- Butuh internet saat membuat ringkasan, soal, kartu, dan chat. Review flashcard dan membaca hasil yang sudah tersimpan tetap bisa saat sinyal lemah.
