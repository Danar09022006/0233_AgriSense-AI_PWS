const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "AgriSense AI RESTful Web Service API",
    version: "1.0.0",
    description:
      "Dokumentasi resmi RESTful Web Service **AgriSense AI** (Final Project Pengembangan Web Service 2026). Dibangun dengan Node.js, Express.js, PostgreSQL (`db_Tanamanku` / Supabase), Sequelize ORM, JWT Authentication & RBAC, Multer File Upload, dan Google Gemini AI.",
    contact: {
      name: "Danar Rohman Rozaqi (0233)",
    },
  },
  servers: [
    {
      url: "/",
      description: "Active Server (Local Development / Vercel Cloud)",
    },
  ],
  tags: [
    { name: "System", description: "Metadata layanan & pemeriksaan koneksi database" },
    { name: "Authentication", description: "Register, Login, Refresh Token, dan Logout" },
    { name: "Users", description: "Fitur 1 CRUDS — Manajemen pengguna & profil (RBAC)" },
    {
      name: "Plants",
      description: "Fitur 2 CRUDS — Manajemen data tanaman & upload foto (Multer)",
    },
    {
      name: "Diagnoses",
      description: "Fitur 3 CRUDS — Diagnosa penyakit daun (Gemini AI) & verifikasi pakar",
    },
    { name: "Schedules", description: "Fitur 4 CRUDS — Jadwal perawatan tanaman" },
    { name: "Catalog", description: "Fitur 5 CRUDS — Katalog ensiklopedia penyakit tanaman" },
    {
      name: "Chatbot",
      description:
        "Asisten Agronomi AgriSense Bot (Gemini AI Multimodal, Konteks Database, & Riwayat Chat)",
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Masukkan JWT `access_token` yang diperoleh dari endpoint `/api/auth/login`.",
      },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Validation or authentication error message" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid", example: "550e8400-e29b-41d4-a716-446655440000" },
          name: { type: "string", example: "Danar Rohman Rozaqi" },
          email: { type: "string", format: "email", example: "danar.petani@gmail.com" },
          role: { type: "string", enum: ["user", "admin"], example: "user" },
          created_at: { type: "string", format: "date-time" },
        },
      },
      Plant: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid", example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890" },
          user_id: {
            type: "string",
            format: "uuid",
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
          plant_name: { type: "string", example: "Cabai Rawit Teras" },
          species: { type: "string", example: "Capsicum frutescens" },
          location: { type: "string", example: "Pot Polybag Halaman Belakang" },
          local_image_path: {
            type: "string",
            nullable: true,
            example: "http://localhost:3000/uploads/plant_cabai.jpg",
          },
          created_at: { type: "string", format: "date-time" },
        },
      },
      AiDiagnosis: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid", example: "f47ac10b-58cc-4372-a567-0e02b2c3d479" },
          plant_id: {
            type: "string",
            format: "uuid",
            example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
          },
          plant_name: { type: "string", nullable: true, example: "Cabai Rawit Teras" },
          species: { type: "string", nullable: true, example: "Capsicum frutescens" },
          disease_name: { type: "string", example: "Bercak Daun Cercospora" },
          confidence_score: { type: "number", example: 92.5 },
          symptoms: {
            type: "string",
            example: "Terdapat bercak bulat kecokelatan dengan pusat abu-abu pucat pada daun tua.",
          },
          treatment_recommendation: {
            type: "string",
            example: "Pangkas daun terinfeksi parah dan semprot fungisida mankozeb.",
          },
          is_verified_by_expert: { type: "boolean", example: true },
          expert_notes: {
            type: "string",
            nullable: true,
            example: "Gunakan dosis 2 gram/liter air pada pagi hari.",
          },
          scan_date: { type: "string", format: "date-time" },
        },
      },
      CareSchedule: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid", example: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d" },
          plant_id: {
            type: "string",
            format: "uuid",
            example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
          },
          plant_name: { type: "string", nullable: true, example: "Cabai Rawit Teras" },
          action_type: { type: "string", example: "Pemupukan" },
          schedule_date: { type: "string", format: "date", example: "2026-12-20" },
          is_completed: { type: "boolean", example: false },
          notes: {
            type: "string",
            nullable: true,
            example: "Berikan pupuk NPK 16-16-16 sebanyak 1 sdt/liter air.",
          },
        },
      },
      DiseaseCatalog: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid", example: "3f2504e0-4f89-11d3-9a0c-0305e82c3301" },
          disease_name: { type: "string", example: "Antraknosa (Patek)" },
          host_plant: { type: "string", example: "Cabai, Tomat, Mangga" },
          symptoms: {
            type: "string",
            example: "Muncul bercak hitam cekung berair pada buah dan daun.",
          },
          treatment_guide: {
            type: "string",
            example: "Musnahkan bagian tanaman terinfeksi dan aplikasikan fungisida propineb.",
          },
          updated_by: { type: "string", format: "uuid", nullable: true },
          updated_by_name: {
            type: "string",
            nullable: true,
            example: "Dr. Agr. Budi Santoso (Pakar)",
          },
        },
      },
      ChatMessage: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          user_id: { type: "string", format: "uuid" },
          sender: { type: "string", enum: ["user", "assistant"], example: "assistant" },
          message: {
            type: "string",
            example:
              "Bercak bulat cokelat dengan pusat abu-abu pada cabai mengindikasikan Cercospora.",
          },
          image_url: { type: "string", nullable: true },
          interaction_id: { type: "string", nullable: true },
          created_at: { type: "string", format: "date-time" },
        },
      },
    },
  },
  paths: {
    "/": {
      get: {
        tags: ["System"],
        summary: "Informasi metadata layanan Web Service",
        responses: {
          200: { description: "Metadata layanan AgriSense AI berhasil diambil" },
        },
      },
    },
    "/api/health": {
      get: {
        tags: ["System"],
        summary: "Pemeriksaan kesehatan server & koneksi PostgreSQL via Sequelize",
        responses: {
          200: { description: "Server dan database terhubung" },
          503: { description: "Koneksi database terputus" },
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Registrasi akun pengguna baru (role default: user)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string", example: "Petani Baru" },
                  email: { type: "string", format: "email", example: "petani.baru@gmail.com" },
                  password: { type: "string", minLength: 6, example: "Petani123!" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Registrasi berhasil" },
          400: { description: "Validasi input gagal" },
          409: { description: "Email sudah terdaftar" },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Login pengguna untuk mendapatkan JWT Access Token & Refresh Token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "danar.petani@gmail.com" },
                  password: { type: "string", example: "Petani123!" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Login berhasil, mengembalikan access_token & refresh_token" },
          401: { description: "Email atau password salah" },
        },
      },
    },
    "/api/auth/refresh": {
      post: {
        tags: ["Authentication"],
        summary: "Rotasi Access Token & Refresh Token baru",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["refresh_token"],
                properties: {
                  refresh_token: {
                    type: "string",
                    example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Token berhasil diperbarui" },
          401: { description: "Refresh token tidak valid atau sudah dicabut" },
        },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Authentication"],
        summary: "Logout & cabut refresh token pengguna aktif",
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "Logout berhasil" },
          401: { description: "Token akses tidak valid" },
        },
      },
    },
    "/api/users": {
      get: {
        tags: ["Users"],
        summary: "Read & Search daftar seluruh pengguna (Khusus Admin)",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "search",
            in: "query",
            schema: { type: "string" },
            description: "Cari berdasarkan nama, email, atau role",
          },
          {
            name: "role",
            in: "query",
            schema: { type: "string", enum: ["user", "admin"] },
            description: "Filter berdasarkan role pengguna",
          },
        ],
        responses: {
          200: { description: "Daftar pengguna berhasil diambil" },
          403: { description: "Bukan role admin" },
        },
      },
      post: {
        tags: ["Users"],
        summary: "Create pengguna baru beserta penetapan role (Khusus Admin)",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string", example: "Ir. Rina Agronomi" },
                  email: { type: "string", format: "email", example: "rina.pakar@agrisense.ai" },
                  password: { type: "string", minLength: 6, example: "Admin123!" },
                  role: { type: "string", enum: ["user", "admin"], example: "admin" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Pengguna berhasil dibuat" },
          403: { description: "Bukan role admin" },
        },
      },
    },
    "/api/users/me": {
      get: {
        tags: ["Users"],
        summary: "Read profil pengguna yang sedang login",
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "Profil pengguna aktif" },
        },
      },
    },
    "/api/users/{id}": {
      get: {
        tags: ["Users"],
        summary: "Read detail pengguna berdasarkan UUID (Admin atau pemilik akun)",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: { description: "Detail pengguna ditemukan" },
          403: { description: "Tidak memiliki izin akses" },
          404: { description: "Pengguna tidak ditemukan" },
        },
      },
      put: {
        tags: ["Users"],
        summary: "Update data pengguna / profil berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "Danar Rohman Update" },
                  email: { type: "string", format: "email", example: "danar.petani@gmail.com" },
                  password: { type: "string", minLength: 6 },
                  role: { type: "string", enum: ["user", "admin"] },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Data pengguna berhasil diperbarui" },
          403: { description: "Tidak diizinkan mengubah akun lain atau mengubah role" },
        },
      },
      delete: {
        tags: ["Users"],
        summary: "Delete pengguna berdasarkan UUID (Khusus Admin)",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: { description: "Pengguna berhasil dihapus" },
          403: { description: "Bukan role admin" },
          404: { description: "Pengguna tidak ditemukan" },
        },
      },
    },
    "/api/plants": {
      get: {
        tags: ["Plants"],
        summary: "Read & Search daftar tanaman milik pengguna",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "search",
            in: "query",
            schema: { type: "string" },
            description: "Cari berdasarkan nama tanaman, spesies, atau lokasi",
          },
          {
            name: "all",
            in: "query",
            schema: { type: "boolean" },
            description: "Khusus admin: tampilkan tanaman seluruh pengguna jika bernilai true",
          },
        ],
        responses: {
          200: { description: "Daftar tanaman berhasil diambil" },
        },
      },
      post: {
        tags: ["Plants"],
        summary: "Create tanaman baru (mendukung JSON maupun upload foto via Multer)",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["plant_name", "species", "location"],
                properties: {
                  plant_name: { type: "string", example: "Cabai Rawit Teras" },
                  species: { type: "string", example: "Capsicum frutescens" },
                  location: { type: "string", example: "Halaman Belakang" },
                  local_image_path: { type: "string", nullable: true },
                },
              },
            },
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["plant_name", "species", "location"],
                properties: {
                  plant_name: { type: "string", example: "Cabai Rawit Teras" },
                  species: { type: "string", example: "Capsicum frutescens" },
                  location: { type: "string", example: "Halaman Belakang" },
                  image: {
                    type: "string",
                    format: "binary",
                    description: "File foto tanaman (JPG/PNG/WEBP, maks 5MB)",
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Tanaman berhasil ditambahkan" },
          400: { description: "Validasi gagal" },
        },
      },
    },
    "/api/plants/{id}": {
      get: {
        tags: ["Plants"],
        summary: "Read detail tanaman berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: { description: "Detail tanaman ditemukan" },
          404: { description: "Tanaman tidak ditemukan" },
        },
      },
      put: {
        tags: ["Plants"],
        summary: "Update data tanaman (mendukung JSON maupun upload foto baru via Multer)",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["plant_name", "species", "location"],
                properties: {
                  plant_name: { type: "string", example: "Cabai Rawit Unggul" },
                  species: { type: "string", example: "Capsicum frutescens" },
                  location: { type: "string", example: "Greenhouse Blok A" },
                  local_image_path: { type: "string", nullable: true },
                },
              },
            },
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["plant_name", "species", "location"],
                properties: {
                  plant_name: { type: "string" },
                  species: { type: "string" },
                  location: { type: "string" },
                  image: { type: "string", format: "binary" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Tanaman berhasil diperbarui" },
          404: { description: "Tanaman tidak ditemukan" },
        },
      },
      delete: {
        tags: ["Plants"],
        summary: "Delete tanaman berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: { description: "Tanaman berhasil dihapus" },
          404: { description: "Tanaman tidak ditemukan" },
        },
      },
    },
    "/api/plants/{id}/image": {
      post: {
        tags: ["Plants"],
        summary: "Upload atau ganti foto tanaman menggunakan Multer (multipart/form-data)",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["image"],
                properties: {
                  image: {
                    type: "string",
                    format: "binary",
                    description: "File gambar tanaman (JPEG, PNG, WEBP maks 5MB)",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Foto tanaman berhasil diunggah dan disimpan" },
          400: { description: "File tidak valid" },
        },
      },
    },
    "/api/diagnoses": {
      get: {
        tags: ["Diagnoses"],
        summary: "Read & Search riwayat diagnosa penyakit tanaman",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "search",
            in: "query",
            schema: { type: "string" },
            description: "Cari berdasarkan nama penyakit, gejala, atau nama tanaman",
          },
          {
            name: "plant_id",
            in: "query",
            schema: { type: "string", format: "uuid" },
            description: "Filter berdasarkan UUID tanaman",
          },
          {
            name: "verified",
            in: "query",
            schema: { type: "boolean" },
            description: "Filter status verifikasi pakar (true/false)",
          },
        ],
        responses: {
          200: { description: "Daftar riwayat diagnosa berhasil diambil" },
        },
      },
      post: {
        tags: ["Diagnoses"],
        summary: "Create catatan diagnosa penyakit tanaman secara manual",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["plant_id", "disease_name", "symptoms", "treatment_recommendation"],
                properties: {
                  plant_id: {
                    type: "string",
                    format: "uuid",
                    example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
                  },
                  disease_name: { type: "string", example: "Bercak Daun Cercospora" },
                  confidence_score: { type: "number", example: 90 },
                  symptoms: { type: "string", example: "Bercak bulat kecokelatan pada daun tua." },
                  treatment_recommendation: {
                    type: "string",
                    example: "Pangkas daun sakit dan aplikasikan fungisida mankozeb.",
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Catatan diagnosa berhasil disimpan" },
        },
      },
    },
    "/api/diagnoses/scan": {
      post: {
        tags: ["Diagnoses"],
        summary:
          "Create diagnosa otomatis menggunakan Google Gemini AI (Base64 JSON atau File Multer)",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["plant_id", "image"],
                properties: {
                  plant_id: {
                    type: "string",
                    format: "uuid",
                    example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
                  },
                  image: {
                    type: "string",
                    format: "binary",
                    description: "Foto daun tanaman yang ingin dianalisis AI",
                  },
                },
              },
            },
            "application/json": {
              schema: {
                type: "object",
                required: ["plant_id", "image_base64"],
                properties: {
                  plant_id: {
                    type: "string",
                    format: "uuid",
                    example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
                  },
                  image_base64: {
                    type: "string",
                    example: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ...",
                  },
                  mime_type: { type: "string", example: "image/jpeg" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Hasil analisis AI berhasil disimpan" },
          400: { description: "Input tidak valid" },
          503: { description: "GEMINI_API_KEY belum dikonfigurasi" },
        },
      },
    },
    "/api/diagnoses/{id}": {
      get: {
        tags: ["Diagnoses"],
        summary: "Read detail hasil diagnosa berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: { description: "Detail diagnosa ditemukan" },
          404: { description: "Diagnosa tidak ditemukan" },
        },
      },
      put: {
        tags: ["Diagnoses"],
        summary: "Update data hasil diagnosa berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  disease_name: { type: "string" },
                  confidence_score: { type: "number" },
                  symptoms: { type: "string" },
                  treatment_recommendation: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Diagnosa berhasil diperbarui" },
        },
      },
      delete: {
        tags: ["Diagnoses"],
        summary: "Delete riwayat diagnosa berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: { description: "Diagnosa berhasil dihapus" },
          404: { description: "Diagnosa tidak ditemukan" },
        },
      },
    },
    "/api/diagnoses/{id}/verify": {
      patch: {
        tags: ["Diagnoses"],
        summary: "Verifikasi hasil diagnosa AI oleh Pakar / Admin",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  is_verified_by_expert: { type: "boolean", example: true },
                  expert_notes: {
                    type: "string",
                    example: "Diagnosa sesuai, semprot pada pagi hari.",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Status verifikasi pakar diperbarui" },
          403: { description: "Khusus role admin" },
        },
      },
    },
    "/api/schedules": {
      get: {
        tags: ["Schedules"],
        summary: "Read & Search jadwal perawatan tanaman",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "search",
            in: "query",
            schema: { type: "string" },
            description: "Cari berdasarkan jenis tindakan, catatan, atau nama tanaman",
          },
          { name: "plant_id", in: "query", schema: { type: "string", format: "uuid" } },
          { name: "action_type", in: "query", schema: { type: "string" } },
          { name: "is_completed", in: "query", schema: { type: "boolean" } },
        ],
        responses: {
          200: { description: "Daftar jadwal perawatan berhasil diambil" },
        },
      },
      post: {
        tags: ["Schedules"],
        summary: "Create jadwal perawatan tanaman baru",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["plant_id", "action_type", "schedule_date"],
                properties: {
                  plant_id: {
                    type: "string",
                    format: "uuid",
                    example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
                  },
                  action_type: { type: "string", example: "Pemupukan" },
                  schedule_date: { type: "string", format: "date", example: "2026-12-25" },
                  is_completed: { type: "boolean", example: false },
                  notes: { type: "string", example: "Pupuk NPK 16-16-16 dosis 1 sdt/L" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Jadwal perawatan berhasil dibuat" },
        },
      },
    },
    "/api/schedules/{id}": {
      get: {
        tags: ["Schedules"],
        summary: "Read detail jadwal perawatan berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: { description: "Detail jadwal ditemukan" },
          404: { description: "Jadwal tidak ditemukan" },
        },
      },
      put: {
        tags: ["Schedules"],
        summary: "Update jadwal perawatan berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  action_type: { type: "string", example: "Penyiraman" },
                  schedule_date: { type: "string", format: "date", example: "2026-12-26" },
                  is_completed: { type: "boolean", example: true },
                  notes: { type: "string", example: "Sudah disiram pagi hari" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Jadwal perawatan berhasil diperbarui" },
        },
      },
      patch: {
        tags: ["Schedules"],
        summary: "Partial update status/detail jadwal perawatan berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  is_completed: { type: "boolean", example: true },
                  notes: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Jadwal perawatan berhasil diperbarui" },
        },
      },
      delete: {
        tags: ["Schedules"],
        summary: "Delete jadwal perawatan berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: { description: "Jadwal berhasil dihapus" },
        },
      },
    },
    "/api/catalog": {
      get: {
        tags: ["Catalog"],
        summary: "Read & Search katalog penyakit tanaman",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "search",
            in: "query",
            schema: { type: "string" },
            description: "Cari nama penyakit, tanaman inang, atau gejala",
          },
        ],
        responses: {
          200: { description: "Daftar katalog penyakit berhasil diambil" },
        },
      },
      post: {
        tags: ["Catalog"],
        summary: "Create entri katalog penyakit baru (Khusus Admin)",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["disease_name", "host_plant", "symptoms", "treatment_guide"],
                properties: {
                  disease_name: { type: "string", example: "Hawar Daun Bakteri (Kresek)" },
                  host_plant: { type: "string", example: "Padi" },
                  symptoms: {
                    type: "string",
                    example: "Garis kebasahan pada tepi daun yang menguning dan mengering.",
                  },
                  treatment_guide: {
                    type: "string",
                    example:
                      "Atur pengairan berselang, kurangi pupuk N berlebih, gunakan bakterisida.",
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Katalog berhasil ditambahkan" },
          403: { description: "Khusus role admin" },
        },
      },
    },
    "/api/catalog/{id}": {
      get: {
        tags: ["Catalog"],
        summary: "Read detail katalog penyakit berdasarkan UUID",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: { description: "Detail katalog penyakit ditemukan" },
          404: { description: "Entri katalog tidak ditemukan" },
        },
      },
      put: {
        tags: ["Catalog"],
        summary: "Update entri katalog penyakit berdasarkan UUID (Khusus Admin)",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["disease_name", "host_plant", "symptoms", "treatment_guide"],
                properties: {
                  disease_name: { type: "string" },
                  host_plant: { type: "string" },
                  symptoms: { type: "string" },
                  treatment_guide: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Katalog berhasil diperbarui" },
          403: { description: "Khusus role admin" },
        },
      },
      delete: {
        tags: ["Catalog"],
        summary: "Delete entri katalog penyakit berdasarkan UUID (Khusus Admin)",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: { description: "Katalog berhasil dihapus" },
          403: { description: "Khusus role admin" },
        },
      },
    },
    "/api/chat": {
      post: {
        tags: ["Chatbot"],
        summary:
          "Kirim pesan teks dan/atau foto daun ke AgriSense Bot (Mode Publik atau Login JWT)",
        description:
          "Dapat digunakan langsung tanpa token (mode publik, memakai konteks katalog penyakit) maupun dengan Bearer Token (mode terautentikasi: menyertakan konteks tanaman, riwayat diagnosa AI, jadwal perawatan pribadi, serta menyimpan riwayat chat ke PostgreSQL).",
        security: [{}, { BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  message: {
                    type: "string",
                    example:
                      "Daun cabai saya ada bercak cokelat dengan pusat abu-abu, penyakit apa ini?",
                  },
                  image: {
                    type: "string",
                    format: "binary",
                    description: "Opsional: foto daun tanaman (JPEG/PNG/WEBP, maks 5MB)",
                  },
                  previous_interaction_id: { type: "string" },
                },
              },
            },
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: {
                    type: "string",
                    example: "Bagaimana cara mengatasi bercak daun Cercospora pada cabai?",
                  },
                  image_base64: { type: "string" },
                  mime_type: { type: "string", example: "image/jpeg" },
                  previous_interaction_id: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Balasan AgriSense Bot berhasil dihasilkan" },
          400: { description: "Pesan dan gambar kosong atau input tidak valid" },
          503: { description: "GEMINI_API_KEY belum dikonfigurasi" },
        },
      },
    },
    "/api/chat/history": {
      get: {
        tags: ["Chatbot"],
        summary: "Ambil riwayat percakapan chatbot milik pengguna yang sedang login",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 100 },
            description: "Batas jumlah pesan yang diambil (maksimal 200)",
          },
        ],
        responses: {
          200: { description: "Riwayat chat berhasil diambil" },
          401: { description: "Memerlukan Bearer Token" },
        },
      },
      delete: {
        tags: ["Chatbot"],
        summary: "Hapus seluruh riwayat percakapan chatbot milik pengguna aktif",
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "Riwayat chat berhasil dibersihkan" },
          401: { description: "Memerlukan Bearer Token" },
        },
      },
    },
  },
};

export default swaggerSpec;
