import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';

// @desc    Record or update student attendance
// @route   POST /api/attendance
// @access  Private (Driver / Admin)
export const markAttendance = async (req, res, next) => {
  try {
    const { studentId, tripId, vanId, status } = req.body;

    if (!studentId || !status) {
      return res.status(400).json({ success: false, message: 'Student ID and status are required.' });
    }

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find existing attendance for today
    let record = await Attendance.findOne({
      studentId,
      date: { $gte: today },
    });

    if (record) {
      record.status = status;
      if (status === 'Picked Up' && !record.pickupTime) {
        record.pickupTime = timeStr;
      }
      if (status === 'Dropped Off') {
        record.dropoffTime = timeStr;
      }
      if (tripId) record.tripId = tripId;
      if (vanId) record.vanId = vanId;
      record.recordedBy = req.user._id;
      await record.save();
    } else {
      record = await Attendance.create({
        studentId,
        tripId,
        vanId,
        date: new Date(),
        status,
        pickupTime: status === 'Picked Up' ? timeStr : null,
        dropoffTime: status === 'Dropped Off' ? timeStr : null,
        recordedBy: req.user._id,
      });
    }

    // Also update current status on Student model for fast parent queries
    await Student.findByIdAndUpdate(studentId, { status });

    res.status(200).json({
      success: true,
      message: `Student status recorded as "${status}".`,
      data: record,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance records (filtered by date, van, student)
// @route   GET /api/attendance
// @access  Private
export const getAttendance = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.date) {
      const d = new Date(req.query.date);
      d.setHours(0, 0, 0, 0);
      const nextDay = new Date(d);
      nextDay.setDate(d.getDate() + 1);
      filter.date = { $gte: d, $lt: nextDay };
    }

    if (req.query.studentId) {
      filter.studentId = req.query.studentId;
    }

    if (req.query.vanId) {
      filter.vanId = req.query.vanId;
    }

    if (req.query.status && req.query.status !== 'ALL') {
      filter.status = req.query.status;
    }

    const records = await Attendance.find(filter)
      .populate('studentId', 'name studentId class section photo')
      .populate('vanId', 'registrationNumber')
      .populate('tripId')
      .sort({ date: -1 });

    res.status(200).json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};
