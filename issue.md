# Feature Implementation Plan: User Login API

## Deskripsi Fitur
Dokumen ini berisi tahapan implementasi fitur login pengguna. Fitur ini mencakup pembuatan tabel `sessions` di database untuk menyimpan sesi user (token) dan pembuatan API endpoint login.

Perencanaan ini disusun secara high-level agar dapat dengan mudah diikuti dan diimplementasikan.

---

## 1. Persiapan Database & Schema

Kita perlu memperbarui schema database untuk menambahkan tabel `sessions` yang memiliki relasi (Foreign Key) ke tabel `users`.

**Target File:** `src/db/schema.ts`

**Struktur Tabel `sessions`:**
- `id`: Integer, Primary Key, Auto Increment
- `token`: Varchar(255), Not Null (akan berisi UUID string untuk token sesi login)
- `userId` (`user_id`): Integer, Not Null (Foreign Key yang merujuk ke `id` pada tabel `users`)
- `createdAt` (`created_at`): Timestamp, Default Current Timestamp

**Langkah Implementasi:**
1. Tambahkan definisi tabel `sessions` menggunakan Drizzle ORM di `schema.ts`.
2. Pastikan membuat relasi yang tepat antara `sessions.user_id` dengan `users.id`.
3. Setelah selesai mendefinisikan skema, jalankan migrasi untuk memperbarui database MySQL (contoh: `bun run db:generate` dan `bun run db:push`).

---

## 2. Struktur Folder & File

Sama seperti fitur registrasi sebelumnya, kita tetap menggunakan struktur `routes` dan `services` yang sudah ada:

- **Service File:** `src/services/users-service.ts`
- **Route File:** `src/routes/users-route.ts`

---

## 3. Implementasi Business Logic (Service)

**Target File:** `src/services/users-service.ts`

**Langkah Implementasi:**
1. Buat fungsi baru, misalnya `loginUser(payload)`.
2. Fungsi ini menerima `email` dan `password`.
3. Lakukan query ke database (tabel `users`) berdasarkan `email`.
   - Jika user tidak ditemukan, langsung kembalikan error.
4. Jika user ditemukan, verifikasi password:
   - Gunakan `Bun.password.verify(password, hashedPasswordFromDb)` untuk membandingkan password input dengan hash yang ada di database.
   - Jika verifikasi gagal (password salah), kembalikan error.
5. Jika password benar (berhasil login):
   - Generate sebuah UUID (misalnya menggunakan `crypto.randomUUID()`) sebagai `token`.
   - Simpan token tersebut ke dalam tabel `sessions` beserta `userId` dari user yang berhasil login.
6. Kembalikan balikan sukses (success response) berisi `token` beserta profil `user` (seperti `id`, `name`, `email`).

---

## 4. Implementasi API Endpoint (Route)

**Target File:** `src/routes/users-route.ts`

**Spesifikasi API:**
- **Endpoint:** `POST /api/users/login` (atau di bawah prefix `/api` dengan path `/users/login` / `/login`)
- **Request Body (JSON):**
  ```json
  {
      "email": "eko@localhost",
      "password": "rahasia"
  }
  ```
- **Response Sukses (HTTP 200):**
  ```json
  {
      "data": {
          "token": "d8b07049-51fa-4f9b-9c7f-f7d187211158",
          "user": {
              "id": 1,
              "name": "Eko",
              "email": "eko@localhost"
          }
      }
  }
  ```
- **Response Error (HTTP 400/401):** *(jika email atau password salah)*
  ```json
  {
      "error": "Email atau password salah"
  }
  ```

**Langkah Implementasi:**
1. Tambahkan route `POST /login` ke dalam Elysia plugin yang menangani entitas users.
2. Definisikan validasi body request menggunakan TypeBox (`t.Object`). Pastikan input berupa `email` dan `password` berbentuk string.
3. Di dalam handler, panggil fungsi `loginUser` dari service.
4. Tangani hasil yang dikembalikan service. Apabila gagal (email/password salah), kembalikan status HTTP 400 atau 401 dan JSON error message: `"Email atau password salah"`.
5. Apabila sukses, kembalikan response JSON yang sesuai dengan spesifikasi di atas.

---

## 5. Pengujian (Testing)

**Target:** `src/index.ts` (sudah teregistrasi) dan testing menggunakan `curl`/Postman.

**Langkah Implementasi:**
1. Pastikan server Elysia berjalan (`bun run dev`).
2. Lakukan uji coba login dengan email dan password yang benar (seharusnya mengembalikan token & profil user).
3. Lakukan uji coba login dengan password yang salah atau email yang belum terdaftar (seharusnya mengembalikan `"Email atau password salah"`).
