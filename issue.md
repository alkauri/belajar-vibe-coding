# Perencanaan: Unit Test untuk Semua API Endpoint

## Deskripsi Tugas
Tugas ini bertujuan untuk membuat pengujian otomatis (Unit Test) untuk semua API endpoint yang tersedia pada aplikasi ini menggunakan `bun test`. Pengujian ini harus disimpan di dalam folder `tests`.

**Aturan Penting:**
Untuk menjaga konsistensi dan menghindari *flaky tests* (test yang kadang berhasil kadang gagal akibat data sebelumnya), **setiap skenario test WAJIB membersihkan/menghapus data terkait (seperti `users` dan `sessions`) dari database terlebih dahulu sebelum dieksekusi.**

---

## Daftar Skenario Pengujian

Berikut adalah skenario-skenario yang harus dicakup untuk setiap API endpoint. Silakan implementasikan detail kodenya berdasarkan skenario di bawah ini:

### 1. API Registrasi User (`POST /api/`)
- **[Success]** Mendaftar dengan data lengkap (name, email, password) yang valid harus mengembalikan status sukses (200 OK).
- **[Error]** Mendaftar menggunakan email yang sudah terdaftar sebelumnya harus gagal (Email sudah terdaftar).
- **[Error]** Mendaftar dengan format email yang tidak valid harus gagal (Bad Request / 422 Unprocessable Entity).
- **[Error]** Mendaftar dengan `name` yang memiliki panjang lebih dari 255 karakter harus ditolak oleh validasi rute (422 Unprocessable Entity).
- **[Error]** Mengirim payload kosong atau *field* yang tidak lengkap harus gagal (422 Unprocessable Entity).

### 2. API Login User (`POST /api/users/login` & `POST /api/login`)
- **[Success]** Login dengan kredensial (email & password) yang benar harus berhasil dan mengembalikan token serta data user (200 OK).
- **[Error]** Login menggunakan email yang belum terdaftar harus gagal dengan pesan "Email atau password salah".
- **[Error]** Login dengan password yang salah harus gagal dengan pesan "Email atau password salah".
- **[Error]** Mengirim format email yang tidak valid (misal: panjang melebihi 255 karakter) harus gagal oleh validasi (422 Unprocessable Entity).

### 3. API Get Current User (`GET /api/users/current`)
- **[Success]** Mengirim request dengan Header `Authorization: Bearer <valid_token>` harus berhasil dan mengembalikan detail data user tersebut.
- **[Error]** Mengirim request tanpa menyertakan Header Authorization harus ditolak (401 Unauthorized).
- **[Error]** Mengirim request dengan token yang formatnya salah, tidak valid, atau sembarang karakter harus ditolak (401 Unauthorized).
- **[Error]** Mengirim request dengan token milik user yang sesinya sudah dihapus (sudah di-logout) harus ditolak (401 Unauthorized).

### 4. API Logout User (`DELETE /api/users/logout` & `DELETE /api/logout`)
- **[Success]** Mengirim request dengan Header `Authorization: Bearer <valid_token>` harus sukses dan mengembalikan data "OK". Sesi tersebut juga harus terhapus di database.
- **[Error]** Mengirim request tanpa menyertakan Header Authorization harus gagal (401 Unauthorized).
- **[Error]** Mengirim request dengan token acak/tidak valid harus ditolak (401 Unauthorized).
- **[Error]** Melakukan percobaan logout 2 kali berturut-turut dengan token yang sama harus gagal pada percobaan kedua (401 Unauthorized).

---

## Catatan Implementasi
- Gunakan modul standar dari `bun:test` (seperti `describe`, `it`, `expect`, `beforeEach`).
- Lakukan request HTTP langsung ke aplikasi ElysiaJS (menggunakan `app.handle(new Request(...))`).
- Pada block `beforeEach`, jalankan *query* Drizzle untuk me-*truncate* atau *delete all* record dari tabel `users` dan `sessions`.
