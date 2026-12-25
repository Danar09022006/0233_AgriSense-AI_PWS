import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import {
  sequelize,
  User,
  Plant,
  AiDiagnosis,
  CareSchedule,
  DiseaseCatalog,
} from "../models/index.js";
import { initDatabase } from "./initDb.js";

const __filename = fileURLToPath(import.meta.url);

// Fixed deterministic UUIDs so seeder is idempotent and easy to reference in testing
const IDS = {
  adminUser: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  petaniDanar: "550e8400-e29b-41d4-a716-446655440000",
  petaniSiti: "6ba7b810-9dad-11d1-80b4-00c04fd430c8",

  plantCabai: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  plantTomat: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  plantMonstera: "c3d4e5f6-a7b8-9012-cdef-123456789012",
  plantPadi: "d4e5f6a7-b8c9-0123-defa-234567890123",

  diagCercospora: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  diagLateBlight: "11111111-2222-4333-8444-555555555555",
  diagKlorosis: "22222222-3333-4444-8555-666666666666",

  schedPemupukan: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  schedPenyiraman: "33333333-4444-4555-8666-777777777777",
  schedPengobatan: "44444444-5555-4666-8777-888888888888",
  schedTomatSiram: "55555555-6666-4777-8888-999999999999",

  catAntraknosa: "3f2504e0-4f89-11d3-9a0c-0305e82c3301",
  catCercospora: "66666666-7777-4888-8999-aaaaaaaaaaaa",
  catLateBlight: "77777777-8888-4999-8aaa-bbbbbbbbbbbb",
  catPowderyMildew: "88888888-9999-4aaa-8bbb-cccccccccccc",
  catFusarium: "99999999-aaaa-4bbb-8ccc-dddddddddddd",
  catKutuKebul: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee",
};

export async function runSeeder({ reset = false } = {}) {
  await initDatabase({ force: reset });

  await sequelize.transaction(async (transaction) => {
    const adminHash = await bcrypt.hash("Admin123!", 10);
    const userHash = await bcrypt.hash("Petani123!", 10);

    // 1. Users
    await User.bulkCreate(
      [
        {
          id: IDS.adminUser,
          name: "Dr. Agr. Budi Santoso (Pakar)",
          email: "pakar@agrisense.ai",
          password_hash: adminHash,
          role: "admin",
        },
        {
          id: IDS.petaniDanar,
          name: "Danar Rohman Rozaqi",
          email: "danar.petani@gmail.com",
          password_hash: userHash,
          role: "user",
        },
        {
          id: IDS.petaniSiti,
          name: "Siti Aminah",
          email: "siti.kebun@gmail.com",
          password_hash: userHash,
          role: "user",
        },
      ],
      { ignoreDuplicates: true, transaction },
    );

    // 2. Plants
    await Plant.bulkCreate(
      [
        {
          id: IDS.plantCabai,
          user_id: IDS.petaniDanar,
          plant_name: "Cabai Rawit Teras",
          species: "Capsicum frutescens",
          location: "Pot Polybag Halaman Belakang",
          local_image_path: "/data/user/0/com.pam.agrisense/files/plant_cabai_01.jpg",
        },
        {
          id: IDS.plantTomat,
          user_id: IDS.petaniDanar,
          plant_name: "Tomat Cherry Balkon",
          species: "Solanum lycopersicum",
          location: "Pot Gantung Balkon Lantai 2",
          local_image_path: "/data/user/0/com.pam.agrisense/files/plant_tomat_02.jpg",
        },
        {
          id: IDS.plantMonstera,
          user_id: IDS.petaniDanar,
          plant_name: "Monstera Deliciosa",
          species: "Monstera deliciosa",
          location: "Teras Depan Rumah",
          local_image_path: "/data/user/0/com.pam.agrisense/files/plant_monstera_03.jpg",
        },
        {
          id: IDS.plantPadi,
          user_id: IDS.petaniSiti,
          plant_name: "Padi Varietas Ciherang",
          species: "Oryza sativa",
          location: "Sawah Blok B2",
          local_image_path: "/data/user/0/com.pam.agrisense/files/plant_padi_04.jpg",
        },
      ],
      { ignoreDuplicates: true, transaction },
    );

    // 3. AI Diagnoses
    await AiDiagnosis.bulkCreate(
      [
        {
          id: IDS.diagCercospora,
          plant_id: IDS.plantCabai,
          disease_name: "Bercak Daun Cercospora",
          confidence_score: 92.5,
          symptoms: "Terdapat bercak bulat kecokelatan dengan pusat abu-abu pucat pada daun tua.",
          treatment_recommendation:
            "Pangkas daun yang terinfeksi parah, kurangi kelembapan berlebih, dan semprot fungisida berbahan aktif mankozeb.",
          is_verified_by_expert: true,
          expert_notes: "Diagnosa akurat. Gunakan dosis fungisida 2 gram/liter air pada pagi hari.",
        },
        {
          id: IDS.diagLateBlight,
          plant_id: IDS.plantTomat,
          disease_name: "Busuk Daun (Late Blight)",
          confidence_score: 88.0,
          symptoms:
            "Bercak basah berwarna hijau gelap hingga cokelat kehitaman di tepi daun disertai lapisan putih tipis di bawah daun.",
          treatment_recommendation:
            "Segera buang daun terinfeksi, hindari penyiraman dari atas daun, dan aplikasikan fungisida berbahan aktif klorotalonil.",
          is_verified_by_expert: false,
          expert_notes: null,
        },
        {
          id: IDS.diagKlorosis,
          plant_id: IDS.plantMonstera,
          disease_name: "Klorosis Defisiensi Nitrogen",
          confidence_score: 81.4,
          symptoms:
            "Daun tua menguning merata mulai dari ujung dan tepi daun sementara tulang daun mulai memudar.",
          treatment_recommendation:
            "Berikan pupuk NPK seimbang atau pupuk daun tinggi nitrogen sesuai dosis anjuran, serta periksa drainase pot.",
          is_verified_by_expert: true,
          expert_notes:
            "Pastikan media tanam tidak terlalu padat agar penyerapan unsur hara optimal.",
        },
      ],
      { ignoreDuplicates: true, transaction },
    );

    // 4. Care Schedules
    await CareSchedule.bulkCreate(
      [
        {
          id: IDS.schedPemupukan,
          plant_id: IDS.plantCabai,
          action_type: "Pemupukan",
          schedule_date: "2026-12-15",
          is_completed: false,
          notes: "Berikan pupuk NPK 16-16-16 sebanyak 1 sendok teh dilarutkan dalam 1 liter air.",
        },
        {
          id: IDS.schedPenyiraman,
          plant_id: IDS.plantCabai,
          action_type: "Penyiraman",
          schedule_date: "2026-12-11",
          is_completed: true,
          notes: "Siram secukupnya pada pagi hari di area perakaran (hindari membasahi daun).",
        },
        {
          id: IDS.schedPengobatan,
          plant_id: IDS.plantTomat,
          action_type: "Pengobatan",
          schedule_date: "2026-12-12",
          is_completed: false,
          notes: "Semprot fungisida nabati atau berbahan aktif mankozeb dosis 2g/L pada sore hari.",
        },
        {
          id: IDS.schedTomatSiram,
          plant_id: IDS.plantMonstera,
          action_type: "Penyiraman",
          schedule_date: "2026-12-14",
          is_completed: false,
          notes:
            "Cek kelembapan media 3 cm teratas sebelum menyiram; lap debu pada permukaan daun.",
        },
      ],
      { ignoreDuplicates: true, transaction },
    );

    // 5. Disease Catalog
    await DiseaseCatalog.bulkCreate(
      [
        {
          id: IDS.catAntraknosa,
          disease_name: "Antraknosa (Patek)",
          host_plant: "Cabai, Tomat, Mangga",
          symptoms:
            "Muncul bercak hitam cekung berair pada buah dan daun yang meluas saat musim hujan.",
          treatment_guide:
            "Musnahkan bagian tanaman terinfeksi, atur jarak tanam, dan aplikasikan fungisida propineb atau azoksistrobin.",
          updated_by: IDS.adminUser,
        },
        {
          id: IDS.catCercospora,
          disease_name: "Bercak Daun Cercospora",
          host_plant: "Cabai, Tomat, Terung",
          symptoms:
            "Bercak bulat kecil dengan tepi cokelat tua dan pusat berwarna abu-abu keputihan menyerupai mata katak.",
          treatment_guide:
            "Sanitasi daun tua yang jatuh, perbaiki sirkulasi udara, dan semprot fungisida mankozeb secara berkala.",
          updated_by: IDS.adminUser,
        },
        {
          id: IDS.catLateBlight,
          disease_name: "Busuk Daun (Phytophthora infestans)",
          host_plant: "Tomat, Kentang",
          symptoms:
            "Bercak basah hijau keabu-abuan yang cepat menghitam pada daun dan batang saat kelembapan tinggi.",
          treatment_guide:
            "Kurangi penyiraman berlebih, pangkas bagian sakit, dan gunakan fungisida sistemik berbahan aktif simoksanil.",
          updated_by: IDS.adminUser,
        },
        {
          id: IDS.catPowderyMildew,
          disease_name: "Embun Tepung (Powdery Mildew)",
          host_plant: "Melon, Timun, Mawar",
          symptoms:
            "Lapisan serbuk putih menyerupai tepung pada permukaan atas daun yang menyebabkan daun mengeriting.",
          treatment_guide:
            "Pangkas tunas terinfeksi, tingkatkan paparan sinar matahari pagi, dan semprot sulfur atau fungisida triazol.",
          updated_by: IDS.adminUser,
        },
        {
          id: IDS.catFusarium,
          disease_name: "Layu Fusarium",
          host_plant: "Cabai, Pisang, Tomat",
          symptoms:
            "Tanaman layu mendadak pada siang hari meski tanah lembap; pangkal batang menunjukkan cincin cokelat saat dibelah.",
          treatment_guide:
            "Cabut dan bakar tanaman terinfeksi agar tidak menular, perbaiki drainase, dan aplikasikan Trichoderma sp. pada media tanam.",
          updated_by: IDS.adminUser,
        },
        {
          id: IDS.catKutuKebul,
          disease_name: "Serangan Kutu Kebul (Bemisia tabaci)",
          host_plant: "Cabai, Tomat, Kedelai",
          symptoms:
            "Serangga kecil bersayap putih di balik daun, daun mengeriting kekuningan, dan berisiko menularkan virus gemini.",
          treatment_guide:
            "Pasang perangkap likat kuning (yellow sticky trap), semprot minyak nimba (neem oil) atau insektisida abamektin.",
          updated_by: IDS.adminUser,
        },
      ],
      { ignoreDuplicates: true, transaction },
    );
  });

  console.log("Sequelize seeder completed successfully.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const reset = process.argv.includes("--reset");
  runSeeder({ reset })
    .then(() => sequelize.close())
    .catch((err) => {
      console.error("Seeder failed:", err);
      process.exit(1);
    });
}
