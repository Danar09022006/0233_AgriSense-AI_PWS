import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const DiseaseCatalog = sequelize.define(
  "DiseaseCatalog",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    disease_name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    host_plant: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    symptoms: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    treatment_guide: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    updated_by: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "SET NULL",
    },
  },
  {
    tableName: "disease_catalog",
    timestamps: false,
    indexes: [{ fields: ["disease_name"], name: "idx_disease_catalog_name" }],
  },
);

export default DiseaseCatalog;
