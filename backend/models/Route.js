import mongoose from 'mongoose';

const pickupPointSchema = new mongoose.Schema({
  name: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  time: { type: String, default: '07:15 AM' },
  students: [{ type: String }],
  completed: { type: Boolean, default: false },
});

const routeSchema = new mongoose.Schema(
  {
    routeName: {
      type: String,
      required: [true, 'Route name is required'],
      trim: true,
    },
    pickupPoints: [pickupPointSchema],
    pathCoordinates: [[Number]], // Array of [lat, lng]
    schoolLocation: {
      name: { type: String, default: 'Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)' },
      lat: { type: Number, default: 27.84176 },
      lng: { type: Number, default: 69.268575 },
    },
    assignedVan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Van',
    },
    assignedDriver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    totalDistance: {
      type: String,
      default: '8.4 km',
    },
    estimatedDuration: {
      type: String,
      default: '25 mins',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Route = mongoose.model('Route', routeSchema);
export default Route;
