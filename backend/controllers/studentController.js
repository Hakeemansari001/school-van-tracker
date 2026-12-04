import mongoose from 'mongoose';
import Student from '../models/Student.js';
import User from '../models/User.js';
import Van from '../models/Van.js';

const isValidObjectId = (val) => Boolean(val && mongoose.Types.ObjectId.isValid(val));
const DEFAULT_STUDENT_PHOTO =
  'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&q=80&w=200';

// Resolve parentId and vanId/routeId cleanly from form inputs
const resolveStudentRelations = async (body) => {
  const payload = { ...body };

  if (payload.photo !== undefined) {
    const trimmedPhoto = typeof payload.photo === 'string' ? payload.photo.trim() : '';
    payload.photo = trimmedPhoto || DEFAULT_STUDENT_PHOTO;
  }

  // 1. Resolve Parent User
  if (isValidObjectId(payload.parentId)) {
    const existingParent = await User.findById(payload.parentId);
    if (existingParent) {
      payload.parentName = payload.parentName || existingParent.name;
      payload.parentPhone = payload.parentPhone || existingParent.phone;
    } else {
      delete payload.parentId;
    }
  } else {
    delete payload.parentId;
  }

  if (!payload.parentId) {
    let parentUser = null;
    if (payload.parentPhone) {
      parentUser = await User.findOne({ role: 'parent', phone: payload.parentPhone.trim() });
    }
    if (!parentUser && payload.parentName) {
      parentUser = await User.findOne({
        role: 'parent',
        name: new RegExp(`^${payload.parentName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      });
    }
    if (!parentUser) {
      const uniqueSuffix = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      parentUser = await User.create({
        name: payload.parentName?.trim() || 'Guardian',
        email: `parent_${uniqueSuffix}@schoolvan.edu`,
        password: 'Parent@123',
        phone: payload.parentPhone?.trim() || '+92 300 0000000',
        role: 'parent',
        address: payload.pickupAddress || '',
      });
    }
    payload.parentId = parentUser._id;
    payload.parentName = payload.parentName || parentUser.name;
    payload.parentPhone = payload.parentPhone || parentUser.phone;
  }

  // 2. Resolve Van and Route
  if (!isValidObjectId(payload.vanId)) {
    delete payload.vanId;
  }
  if (!isValidObjectId(payload.routeId)) {
    delete payload.routeId;
  }

  if (!payload.vanId && payload.vanPlate) {
    const vanDoc = await Van.findOne({ registrationNumber: payload.vanPlate.trim() });
    if (vanDoc) {
      payload.vanId = vanDoc._id;
      payload.vanPlate = vanDoc.registrationNumber;
      if (!payload.routeId && vanDoc.routeId) {
        payload.routeId = vanDoc.routeId;
      }
    }
  } else if (payload.vanId && (!payload.vanPlate || !payload.routeId)) {
    const vanDoc = await Van.findById(payload.vanId);
    if (vanDoc) {
      payload.vanPlate = payload.vanPlate || vanDoc.registrationNumber;
      if (!payload.routeId && vanDoc.routeId) {
        payload.routeId = vanDoc.routeId;
      }
    }
  }

  return payload;
};

// @desc    Get all students (or filter by van / parent)
// @route   GET /api/students
// @access  Private (Admin / Driver / Parent)
export const getStudents = async (req, res, next) => {
  try {
    let query = {};

    // Role-based filtering
    if (req.user.role === 'parent') {
      // Parents can ONLY access their own linked children
      query = { parentId: req.user._id };
    } else if (req.user.role === 'driver') {
      // Drivers can ONLY access students assigned to their van
      if (req.user.assignedVanId) {
        query = { vanId: req.user.assignedVanId };
      } else {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }
    } else if (req.query.vanId) {
      query.vanId = req.query.vanId;
    }

    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { name: searchRegex },
        { studentId: searchRegex },
        { parentName: searchRegex },
      ];
    }

    const students = await Student.find(query)
      .populate('vanId', 'registrationNumber model')
      .populate('routeId', 'routeName')
      .sort({ pickupOrder: 1, name: 1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private
export const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('vanId')
      .populate('routeId')
      .populate('parentId', 'name email phone');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    // Authorization check for parent
    if (req.user.role === 'parent' && student.parentId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this student profile.' });
    }

    res.status(200).json({ success: true, data: student });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new student
// @route   POST /api/students
// @access  Private (Admin only)
export const createStudent = async (req, res, next) => {
  try {
    const existingCode = await Student.findOne({ studentId: req.body.studentId?.trim() });
    if (existingCode) {
      return res.status(400).json({
        success: false,
        message: `Student ID "${req.body.studentId}" already exists. Please use a unique Student ID.`,
      });
    }

    const payload = await resolveStudentRelations(req.body);
    const created = await Student.create(payload);

    // Link student to parent User record
    if (created.parentId) {
      await User.findByIdAndUpdate(created.parentId, {
        $addToSet: { linkedStudents: created._id },
      });
    }

    const student = await Student.findById(created._id)
      .populate('vanId', 'registrationNumber model')
      .populate('routeId', 'routeName');

    res.status(201).json({ success: true, data: student });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private (Admin / Driver for status update)
export const updateStudent = async (req, res, next) => {
  try {
    let student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    // Driver can only update boarding status
    if (req.user.role === 'driver') {
      if (req.body.status) {
        student.status = req.body.status;
        await student.save();
        return res.status(200).json({ success: true, data: student });
      } else {
        return res.status(403).json({ success: false, message: 'Drivers can only update student boarding status.' });
      }
    }

    const oldParentId = student.parentId?.toString();
    const updates = await resolveStudentRelations({
      ...student.toObject(),
      ...req.body,
    });
    delete updates._id;
    delete updates.__v;
    delete updates.createdAt;
    delete updates.updatedAt;

    student = await Student.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('vanId', 'registrationNumber model')
      .populate('routeId', 'routeName');

    if (student.parentId && oldParentId && student.parentId.toString() !== oldParentId) {
      await User.findByIdAndUpdate(oldParentId, { $pull: { linkedStudents: student._id } });
      await User.findByIdAndUpdate(student.parentId, { $addToSet: { linkedStudents: student._id } });
    }

    res.status(200).json({ success: true, data: student });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private (Admin only)
export const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    // Remove reference from parent
    if (student.parentId) {
      await User.findByIdAndUpdate(student.parentId, {
        $pull: { linkedStudents: student._id },
      });
    }

    await student.deleteOne();
    res.status(200).json({ success: true, message: 'Student deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
