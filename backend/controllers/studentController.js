import Student from '../models/Student.js';
import User from '../models/User.js';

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
    const student = await Student.create(req.body);

    // Link student to parent User record if parentId provided
    if (student.parentId) {
      await User.findByIdAndUpdate(student.parentId, {
        $addToSet: { linkedStudents: student._id },
      });
    }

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

    student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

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
