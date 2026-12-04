import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
    },
    vanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Van',
    },
    date: {
      type: Date,
      default: Date.now,
      required: true,
    },
    pickupTime: {
      type: String,
    },
    dropoffTime: {
      type: String,
    },
    status: {
      type: String,
      enum: ['Present', 'Picked Up', 'Dropped Off', 'Absent', 'Waiting'],
      default: 'Waiting',
      required: true,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate attendance records for same student on same trip/date
attendanceSchema.index({ studentId: 1, date: 1, tripId: 1 });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;
