import sequelize from "../config/database.js";
import User from "./User.js";
import Plant from "./Plant.js";
import AiDiagnosis from "./AiDiagnosis.js";
import CareSchedule from "./CareSchedule.js";
import DiseaseCatalog from "./DiseaseCatalog.js";

// 1. User <-> Plant (One-to-Many)
User.hasMany(Plant, {
  foreignKey: "user_id",
  as: "plants",
  onDelete: "CASCADE",
});
Plant.belongsTo(User, {
  foreignKey: "user_id",
  as: "owner",
});

// 2. Plant <-> AiDiagnosis (One-to-Many)
Plant.hasMany(AiDiagnosis, {
  foreignKey: "plant_id",
  as: "diagnoses",
  onDelete: "CASCADE",
});
AiDiagnosis.belongsTo(Plant, {
  foreignKey: "plant_id",
  as: "plant",
});

// 3. Plant <-> CareSchedule (One-to-Many)
Plant.hasMany(CareSchedule, {
  foreignKey: "plant_id",
  as: "schedules",
  onDelete: "CASCADE",
});
CareSchedule.belongsTo(Plant, {
  foreignKey: "plant_id",
  as: "plant",
});

// 4. User <-> DiseaseCatalog (One-to-Many)
User.hasMany(DiseaseCatalog, {
  foreignKey: "updated_by",
  as: "updatedCatalogEntries",
  onDelete: "SET NULL",
});
DiseaseCatalog.belongsTo(User, {
  foreignKey: "updated_by",
  as: "editor",
});

export { sequelize, User, Plant, AiDiagnosis, CareSchedule, DiseaseCatalog };
