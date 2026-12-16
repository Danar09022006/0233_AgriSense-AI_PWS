import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const CareSchedule = sequelize.define(
  "CareSchedule",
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
    action_type: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    schedule_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    is_completed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "care_schedules",
    timestamps: false,
    indexes: [
      { fields: ["plant_id"], name: "idx_care_schedules_plant_id" },
      { fields: ["schedule_date"], name: "idx_care_schedules_date" },
    ],
  },
);

export default CareSchedule;
