import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    studentId: {
      type: String,
      required: [true, 'Student ID code is required'],
      unique: true,
      trim: true,
    },
    class: {
      type: String,
      required: true,
      trim: true,
    },
    section: {
      type: String,
      required: true,
      trim: true,
    },
    photo: {
      type: String,
      default: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&q=80&w=200',
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    parentName: {
      type: String,
      trim: true,
    },
    parentPhone: {
      type: String,
      trim: true,
    },
    vanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Van',
    },
    vanPlate: {
      type: String,
      trim: true,
    },
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
    },
    pickupAddress: {
      type: String,
      required: true,
      trim: true,
    },
    pickupCoords: {
      lat: { type: Number, default: 27.8485 },
      lng: { type: Number, default: 69.2735 },
    },
    pickupTimeExpected: {
      type: String,
      default: '07:20 AM',
    },
    dropoffAddress: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: [
        'Waiting for Pickup',
        'Van Approaching',
        'Present',
        'Picked Up',
        'On The Way',
        'Arrived at School',
        'Dropped Off',
        'Absent',
      ],
      default: 'Waiting for Pickup',
    },
    pickupOrder: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

studentSchema.index({ parentId: 1 });
studentSchema.index({ vanId: 1 });

const Student = mongoose.model('Student', studentSchema);
export default Student;
