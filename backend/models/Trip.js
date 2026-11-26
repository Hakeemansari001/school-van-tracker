import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema(
  {
    vanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Van',
      required: true,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
      required: true,
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Paused', 'Completed'],
      default: 'In Progress',
    },
    currentLocation: {
      lat: { type: Number, default: 27.8740 },
      lng: { type: Number, default: 69.2925 },
      speed: { type: Number, default: 0 },
      heading: { type: Number, default: 0 },
      accuracy: { type: Number, default: 5 },
      timestamp: { type: Date, default: Date.now },
    },
    emergencyAlert: {
      isTriggered: { type: Boolean, default: false },
      reason: { type: String },
      timestamp: { type: Date },
      coords: {
        lat: Number,
        lng: Number,
      },
    },
  },
  {
    timestamps: true,
  }
);

tripSchema.index({ driverId: 1, status: 1 });
tripSchema.index({ vanId: 1, status: 1 });

const Trip = mongoose.model('Trip', tripSchema);
export default Trip;
