import mongoose from 'mongoose';

const vanSchema = new mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: [true, 'Vehicle registration plate number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 4,
      max: 60,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    driverName: {
      type: String,
      trim: true,
    },
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
    },
    routeName: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'maintenance', 'inactive'],
      default: 'active',
    },
    fuelLevel: {
      type: String,
      default: '85%',
    },
    lastMaintenance: {
      type: String,
      default: '2026-11-15',
    },
    insuranceExpiry: {
      type: String,
      default: '2027-06-30',
    },
  },
  {
    timestamps: true,
  }
);

const Van = mongoose.model('Van', vanSchema);
export default Van;
