import User from '../models/User.js';
import Student from '../models/Student.js';

// @desc    Get all parents
// @route   GET /api/parents
// @access  Private (Admin)
export const getParents = async (req, res, next) => {
  try {
    const parents = await User.find({ role: 'parent' })
      .populate('linkedStudents', 'name studentId class section vanPlate');

    res.status(200).json({
      success: true,
      count: parents.length,
      data: parents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single parent
// @route   GET /api/parents/:id
// @access  Private (Admin / Parent self)
export const getParentById = async (req, res, next) => {
  try {
    if (req.user.role === 'parent' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const parent = await User.findOne({ _id: req.params.id, role: 'parent' })
      .populate({
        path: 'linkedStudents',
        populate: [
          { path: 'vanId', select: 'registrationNumber model driverName' },
          { path: 'routeId', select: 'routeName schoolLocation pickupPoints' },
        ],
      });

    if (!parent) {
      return res.status(404).json({ success: false, message: 'Parent not found.' });
    }

    res.status(200).json({ success: true, data: parent });
  } catch (error) {
    next(error);
  }
};

// @desc    Create parent account
// @route   POST /api/parents
// @access  Private (Admin)
export const createParent = async (req, res, next) => {
  try {
    const { name, email, password, phone, address } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email already exists.' });
    }

    const parent = await User.create({
      name,
      email,
      password: password || 'Parent@123',
      phone,
      address,
      role: 'parent',
    });

    res.status(201).json({ success: true, data: parent });
  } catch (error) {
    next(error);
  }
};

// @desc    Update parent
// @route   PUT /api/parents/:id
// @access  Private (Admin / Parent self)
export const updateParent = async (req, res, next) => {
  try {
    if (req.user.role === 'parent' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const updates = { ...req.body };
    delete updates.password;

    const parent = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'parent' },
      updates,
      { new: true, runValidators: true }
    );

    if (!parent) {
      return res.status(404).json({ success: false, message: 'Parent not found.' });
    }

    res.status(200).json({ success: true, data: parent });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete parent
// @route   DELETE /api/parents/:id
// @access  Private (Admin)
export const deleteParent = async (req, res, next) => {
  try {
    const parent = await User.findOneAndDelete({ _id: req.params.id, role: 'parent' });
    if (!parent) {
      return res.status(404).json({ success: false, message: 'Parent not found.' });
    }

    res.status(200).json({ success: true, message: 'Parent account removed.' });
  } catch (error) {
    next(error);
  }
};
