import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Van',
      required: true,
    },
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    accuracy: {
      type: Number,
      default: 5,
    },
    speed: {
      type: Number,
      default: 0,
    },
    heading: {
      type: Number,
      default: 0,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// High performance geospatial and telemetry lookups
locationSchema.index({ tripId: 1, timestamp: -1 });
locationSchema.index({ vanId: 1, timestamp: -1 });

const Location = mongoose.model('Location', locationSchema);
export default Location;
