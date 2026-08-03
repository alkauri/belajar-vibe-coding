# Perencanaan: Penambahan Fitur Swagger API Documentation

## Deskripsi Tugas
Tugas ini bertujuan untuk menambahkan antarmuka dokumentasi API interaktif (Swagger UI) ke dalam aplikasi. Dengan adanya Swagger, *user* atau *developer* lain yang ingin menggunakan atau mencoba API di aplikasi ini dapat melihat spesifikasinya dengan jelas dan langsung melakukan pengujian dari *browser* melalui endpoint `/swagger`.

---

## Tahapan Implementasi

Silakan ikuti langkah-langkah berikut secara berurutan untuk mempermudah pengerjaan:

### 1. Instalasi Library
Karena kita menggunakan framework ElysiaJS, kita akan menggunakan plugin bawaan resminya untuk Swagger. 
Jalankan perintah berikut di terminal:
```bash
bun add @elysiajs/swagger
```

### 2. Konfigurasi di `src/index.ts`
Buka file `src/index.ts` dan tambahkan plugin Swagger ke dalam instansi aplikasi Elysia.
- **Import Plugin**: Di bagian atas file, tambahkan:
  ```typescript
  import { swagger } from "@elysiajs/swagger";
  ```
- **Pasang Plugin**: Tambahkan `.use(swagger())` tepat sebelum `.use(usersRoute)`. Contoh:
  ```typescript
  const app = new Elysia()
    .use(swagger({
      documentation: {
        info: {
          title: 'Belajar Vibe Coding API',
          version: '1.0.0'
        }
      }
    }))
    // ... routes yang lain
    .use(usersRoute)
    .listen(process.env.PORT || 3000);
  ```

### 3. (Opsional) Penambahan Meta Deskripsi pada Rute
Agar tampilan Swagger lebih informatif, buka `src/routes/users-route.ts` dan tambahkan parameter konfigurasi pada tiap endpoint. 
Contoh penambahan properti `detail` pada definisi rute:
```typescript
app.post("/", async ({ body }) => { ... }, {
  body: t.Object({ ... }),
  detail: {
    summary: 'Registrasi User Baru',
    tags: ['Users']
  }
})
```
*Lakukan hal serupa untuk rute Login, Get Current User, dan Logout.*

### 4. Pengujian
- Jalankan aplikasi (`bun run dev`).
- Buka *browser* dan navigasikan ke `http://localhost:3000/swagger`.
- Pastikan semua endpoint yang sudah dibuat sebelumnya (Registrasi, Login, Current User, Logout) muncul di sana dan dapat diujicoba secara langsung.
