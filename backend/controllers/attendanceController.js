import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';

const parseLocalDateBounds = (dateStr) => {
  if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    const [y, m, d] = dateStr.trim().split('-').map(Number);
    const start = new Date(y, m - 1, d, 0, 0, 0, 0);
    const end = new Date(y, m - 1, d + 1, 0, 0, 0, 0);
    return { start, end };
  }
  const base = dateStr ? new Date(dateStr) : new Date();
  const start = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0, 0);
  const end = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1, 0, 0, 0, 0);
  return { start, end };
};

const isSameLocalDay = (d1, d2) =>
  d1.getFullYear() === d2.getFullYear() &&
  d1.getMonth() === d2.getMonth() &&
  d1.getDate() === d2.getDate();

// @desc    Record or update student attendance
// @route   POST /api/attendance
// @access  Private (Driver / Admin)
export const markAttendance = async (req, res, next) => {
  try {
    const { studentId, tripId, vanId, status, date } = req.body;

    if (!studentId || !status) {
      return res.status(400).json({ success: false, message: 'Student ID and status are required.' });
    }

    const studentDoc = await Student.findById(studentId);
    if (!studentDoc) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const resolvedVanId = vanId || studentDoc.vanId || undefined;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const { start: dayStart, end: dayEnd } = parseLocalDateBounds(date);
    const today = new Date();
    const recordDate = isSameLocalDay(dayStart, today) ? new Date() : new Date(dayStart.getFullYear(), dayStart.getMonth(), dayStart.getDate(), 12, 0, 0);

    // Find existing attendance for target date
    let record = await Attendance.findOne({
      studentId,
      date: { $gte: dayStart, $lt: dayEnd },
    });

    if (record) {
      record.status = status;
      if (status === 'Present') {
        record.pickupTime = record.pickupTime || timeStr;
        record.dropoffTime = null;
      } else if (status === 'Picked Up') {
        record.pickupTime = record.pickupTime || timeStr;
        record.dropoffTime = null;
      } else if (status === 'Dropped Off') {
        record.dropoffTime = timeStr;
      } else if (status === 'Absent' || status === 'Waiting') {
        record.pickupTime = null;
        record.dropoffTime = null;
      }
      if (tripId) record.tripId = tripId;
      if (resolvedVanId) record.vanId = resolvedVanId;
      record.recordedBy = req.user._id;
      await record.save();
    } else {
      record = await Attendance.create({
        studentId,
        tripId,
        vanId: resolvedVanId,
        date: recordDate,
        status,
        pickupTime: status === 'Picked Up' || status === 'Present' ? timeStr : null,
        dropoffTime: status === 'Dropped Off' ? timeStr : null,
        recordedBy: req.user._id,
      });
    }

    // Update current live status on Student model when marking today's attendance
    if (isSameLocalDay(dayStart, today)) {
      const studentStatus = status === 'Waiting' ? 'Waiting for Pickup' : status;
      await Student.findByIdAndUpdate(studentId, { status: studentStatus });
    }

    const populated = await Attendance.findById(record._id)
      .populate('studentId', 'name studentId class section photo vanPlate')
      .populate('vanId', 'registrationNumber')
      .populate('tripId');

    res.status(200).json({
      success: true,
      message: `Student status recorded as "${status}".`,
      data: populated,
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
      const { start, end } = parseLocalDateBounds(req.query.date);
      filter.date = { $gte: start, $lt: end };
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
      .populate('studentId', 'name studentId class section photo vanPlate')
      .populate('vanId', 'registrationNumber')
      .populate('tripId')
      .sort({ date: -1 });

    res.status(200).json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};
