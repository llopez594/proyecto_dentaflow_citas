import { DataTypes, Model, Optional } from 'sequelize'
import { sequelize } from "./sequelize";

export type AppointmentStatus =
  | 'scheduled'
  | 'checked_in'
  | 'in_service'
  | 'completed'
  | 'no_show'
  | 'cancelled'

export interface AppointmentAttributes {
  id: number
  patientName: string
  email: string
  phone: string
  dni?: string | null
  service: string
  scheduledDate: Date
  notes?: string | null
  status: AppointmentStatus
  checkedInAt?: Date | null
  serviceStartAt?: Date | null
  completedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

type AppointmentCreationAttributes = Optional<
  AppointmentAttributes,
  'id' | 'status' | 'dni' | 'notes' | 'checkedInAt' | 'serviceStartAt' | 'completedAt'
>

class Appointment
  extends Model<AppointmentAttributes, AppointmentCreationAttributes>
  implements AppointmentAttributes {
  public id!: number
  public patientName!: string
  public email!: string
  public phone!: string
  public dni!: string | null
  public service!: string
  public scheduledDate!: Date
  public notes!: string | null
  public status!: AppointmentStatus
  public checkedInAt!: Date | null
  public serviceStartAt!: Date | null
  public completedAt!: Date | null
  public readonly createdAt!: Date
  public readonly updatedAt!: Date
}

Appointment.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    patientName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: { isEmail: true },
    },
    phone: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    dni: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    service: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    scheduledDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(
        'scheduled',
        'checked_in',
        'in_service',
        'completed',
        'no_show',
        'cancelled'
      ),
      allowNull: false,
      defaultValue: 'scheduled',
    },
    checkedInAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    serviceStartAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'appointments',
    modelName: 'Appointment',
    timestamps: true,
    underscored: true,
  }
)

export default Appointment
