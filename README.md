# Belajar Vibe Coding

> *Note: This repository is enhanced with OpenCode AI agent.*

Aplikasi ini adalah sebuah RESTful API sederhana yang mengimplementasikan fitur autentikasi pengguna (Registrasi, Login, Get Current User, dan Logout). Aplikasi ini dibangun dengan tujuan pembelajaran (*vibe coding*) menggunakan runtime Bun yang sangat cepat.

## Technology Stack & Library

- **Runtime & Package Manager**: [Bun](https://bun.sh/)
- **Web Framework**: [ElysiaJS](https://elysiajs.com/) (Framework web backend yang sangat cepat untuk Bun)
- **Database**: MySQL (via `mysql2` driver)
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Validation**: TypeBox (Bawaan ElysiaJS via `t` schema)
- **Testing**: `bun:test` (Bawaan Bun)
- **Password Hashing**: `Bun.password` (Bcrypt)

## Arsitektur & Struktur Folder

Aplikasi ini menggunakan arsitektur modular yang memisahkan antara layer *routing* (kontrol alur HTTP) dan layer *service* (logika bisnis).

### Struktur File

```text
belajar-vibe-coding/
├── src/
│   ├── db/
│   │   ├── index.ts        # Konfigurasi koneksi database
│   │   └── schema.ts       # Definisi skema tabel Drizzle ORM
│   ├── routes/
│   │   └── users-route.ts  # Definisi endpoint (URL, Validasi Body/Header)
│   ├── services/
│   │   └── users-service.ts# Logika bisnis (Validasi, Hashing, Query DB)
│   ├── utils/
│   │   └── auth.ts         # Fungsi helper (misal ekstraksi Bearer token)
│   └── index.ts            # Entry point aplikasi (Inisialisasi server Elysia)
├── tests/
│   └── users.test.ts       # File unit test untuk menguji semua skenario API
├── .env                    # File environment variable (URL Database, PORT)
├── drizzle.config.ts       # Konfigurasi Drizzle Kit (untuk sinkronisasi skema)
├── package.json            # Dependensi aplikasi dan script runner
└── README.md               # Dokumentasi aplikasi
```

### Penamaan File
- Folder `routes` berisi rute HTTP dengan akhiran `-route.ts` (contoh: `users-route.ts`).
- Folder `services` berisi logika bisnis aplikasi dengan akhiran `-service.ts` (contoh: `users-service.ts`).

## Database Schema

Aplikasi ini memiliki dua buah tabel utama yang direlasikan:

### 1. `users`
Tabel ini digunakan untuk menyimpan data kredensial pengguna.
- `id` (BIGINT, Primary Key, Auto Increment)
- `name` (VARCHAR 255)
- `email` (VARCHAR 255, Unique)
- `password` (VARCHAR 255) - *Hashed*
- `created_at` (TIMESTAMP)

### 2. `sessions`
Tabel ini digunakan untuk menyimpan sesi login pengguna (berbasis token).
- `id` (BIGINT, Primary Key, Auto Increment)
- `token` (VARCHAR 255)
- `user_id` (BIGINT, Foreign Key ke `users.id` dengan ON DELETE CASCADE)
- `created_at` (TIMESTAMP)

## Daftar API yang Tersedia

Base URL: `http://localhost:3000`

### 1. Register User
- **Endpoint**: `POST /api/`
- **Body Request**:
  ```json
  {
    "name": "Nama User",
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response Success**: `200 OK` dengan payload `{"data": "OK"}`.

### 2. Login User
- **Endpoint**: `POST /api/users/login` (atau alias `POST /api/login`)
- **Body Request**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response Success**: Mengembalikan token autentikasi.

### 3. Get Current User
- **Endpoint**: `GET /api/users/current`
- **Header**: `Authorization: Bearer <token>`
- **Response Success**: Mengembalikan profil user yang sedang login.

### 4. Logout User
- **Endpoint**: `DELETE /api/users/logout` (atau alias `DELETE /api/logout`)
- **Header**: `Authorization: Bearer <token>`
- **Response Success**: Sesi dihapus dan mengembalikan payload `{"data": "OK"}`.

## Cara Setup Project

1. Pastikan Anda telah menginstal [Bun](https://bun.sh/) di sistem Anda.
2. Clone repository ini dan masuk ke folder project.
3. Jalankan perintah berikut untuk menginstal seluruh dependensi:
   ```bash
   bun install
   ```
4. Buat file `.env` di *root folder* (jika belum ada) dan sesuaikan konfigurasi database (MySQL):
   ```env
   DATABASE_URL="mysql://root@127.0.0.1:3306/belajar_vibe_coding"
   PORT=3000
   ```
5. Terapkan (push) skema database ke MySQL menggunakan Drizzle Kit:
   ```bash
   bun run db:push
   ```

## Cara Menjalankan Aplikasi

Jalankan perintah berikut di terminal:
```bash
bun run dev
```
Aplikasi secara otomatis akan berjalan dalam mode *watch* (mendengarkan perubahan file) di alamat `http://localhost:3000`.

## Cara Melakukan Testing

Aplikasi ini menyediakan serangkaian pengujian (*unit testing*) menggunakan modul bawaan `bun:test` yang dirancang untuk menguji fungsionalitas dan validasi dari setiap API Endpoint.

Untuk menjalankan seluruh *test suite*, jalankan perintah berikut:
```bash
bun test
```
*Catatan: Setiap pengujian otomatis akan menghapus/membersihkan data di dalam database (`users` dan `sessions`) agar mendapatkan state yang selalu fresh dan konsisten pada setiap skenario uji.*
