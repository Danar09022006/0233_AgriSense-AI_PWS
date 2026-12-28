# AgriSense AI — RESTful Web Service (`0233_AgriSense-AI_PWS`)

Backend RESTful Web Service untuk aplikasi **AgriSense AI** — sistem cerdas manajemen tanaman, penjadwalan perawatan, ensiklopedia hama/penyakit, serta deteksi penyakit daun berbasis **Google Gemini AI** dengan verifikasi pakar agronomi.

Proyek ini disusun untuk memenuhi ketentuan **Final Project Pengembangan Web Service (PWS) 2026**.

---

## Tautan Pengumpulan Project Akhir

| Komponen                              | Tautan                                                                                               |
| :------------------------------------ | :--------------------------------------------------------------------------------------------------- |
| **GitHub Repository**                 | `https://github.com/Danar09022006/0233_AgriSense-AI_PWS.git`                                         |
| **Deployment Vercel (Base URL)**      | `https://<nama-project>.vercel.app` _(isi setelah deploy Vercel)_                                    |
| **Swagger UI Online (`/api-docs`)**   | `https://<nama-project>.vercel.app/api-docs` _(isi setelah deploy Vercel)_                           |
| **Entity Relationship Diagram (ERD)** | `[https://docs.google.com/document/d/1QHvxcIf6vTxfFzkav9nsqc2QzVIhWWNS_Q3_5QmU2p4/edit?usp=sharing]` |
| **Use Case Diagram**                  | `[https://docs.google.com/document/d/1QHvxcIf6vTxfFzkav9nsqc2QzVIhWWNS_Q3_5QmU2p4/edit?usp=sharing]` |

---

## 📅Progres Mingguan

---

### Minggu ke-1

- **Inisialisasi & Setup Lingkungan** : inisialisasi proyek Node.js (ES modules) dan Express.js, konfigurasi `.env`, `.gitignore`, `package.json`, serta manajemen variabel.
- **Pondasi Server** : pengaturan server utama `src/server.js` dan `src/app.js`.
- **Perancangan Database** : Perancangan skema PostgreSQL 5 entitas berelasi (`users`, `plants`, `ai_diagnoses`, `care_schedules`,`disease_catalog`), seeder data awal, integrasi layanan diagnosis penyakit daun berbasis Google Gemini AI.
- **Pemodelan 5 Entitas & Relasi Sequelize** : pembuatan layer model di `src/models/` (`User.js`, `Plant.js`, `AiDiagnosis.js`, `CareSchedule.js`, `DiseaseCatalog.js`) beserta definisi asosiasi `hasMany` dan `belongsTo` antar-entitas di `src/models/index.js`.

---

### Minggu ke-2

- **Penanganan Error Handling & Validasi** : pembuatan `AppError`, `asyncHandler`, centralized error handler (`errorMiddleware.js`), utilitas validasi input (`validators.js`).
- **Integrasi Gemini AI** : integrasi layanan diagnosa penyakit daun berbasis Google Gemini AI
  (`geminiService.js`), endpoint autentikasi (`register`, `login`, `refresh`, `logout`) + modul awal, serta
  pengujian unit tahap pertama.
- **Konfigurasi Database & Migrasi Sequelize ORM**: Pembaruan konfigurasi database lengkap dengan dukungan SSL otomatis Supabase (`src/config/database.js`),
- **Middleware JWT, Upload Gambar & Cloud Storage** : middleware JWT & RBAC (`authMiddleware.js`), Implementasi middleware `uploadMiddleware.js`, (`multipart/form-data`, validasi format JPEG/PNG/WEBP maks 5MB) dan `storageService.js`.
- **Dokumentasi API Interaktif** : Penyusunan spesifikasi lengkap seluruh endpoint, skema
  request/response, serta autentikasi `BearerAuth` JWT di `src/docs/swagger.js`, disajikan pada `/api-docs`
- **Pengujian** : Pembuatan entrypoint serverless (`api/index.js`).
