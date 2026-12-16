import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const AiDiagnosis = sequelize.define(
  "AiDiagnosis",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    plant_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "plants",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    disease_name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    confidence_score: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      validate: {
        min: 0,
        max: 100,
      },
    },
    symptoms: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    treatment_recommendation: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    is_verified_by_expert: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    expert_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    scan_date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "ai_diagnoses",
    timestamps: false,
    indexes: [{ fields: ["plant_id"], name: "idx_ai_diagnoses_plant_id" }],
  },
);

export default AiDiagnosis;
