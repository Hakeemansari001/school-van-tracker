import mongoose from 'mongoose';
import User from '../models/User.js';
import Student from '../models/Student.js';

const isValidObjectId = (val) => Boolean(val && mongoose.Types.ObjectId.isValid(val));

// @desc    Get all parents
// @route   GET /api/parents
// @access  Private (Admin)
export const getParents = async (req, res, next) => {
  try {
    const parents = await User.find({ role: 'parent' })
      .populate('linkedStudents', 'name studentId class section vanPlate')
      .sort({ createdAt: -1 });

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
    const { name, email, password, phone, address, status, isActive, linkedStudents } = req.body;

    const normalizedEmail = email?.toLowerCase().trim();
    if (!normalizedEmail) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email already exists.' });
    }

    const validStudentIds = Array.isArray(linkedStudents)
      ? linkedStudents.filter(isValidObjectId)
      : [];
    const activeFlag = typeof isActive === 'boolean' ? isActive : status !== 'Inactive';

    const parent = await User.create({
      name: name?.trim(),
      email: normalizedEmail,
      password: password?.trim() || 'Parent@123',
      phone: phone?.trim(),
      address: address?.trim(),
      role: 'parent',
      isActive: activeFlag,
      linkedStudents: validStudentIds,
    });

    if (validStudentIds.length > 0) {
      await Student.updateMany(
        { _id: { $in: validStudentIds } },
        { parentId: parent._id, parentName: parent.name, parentPhone: parent.phone }
      );
    }

    const populatedParent = await User.findById(parent._id)
      .populate('linkedStudents', 'name studentId class section vanPlate');

    res.status(201).json({ success: true, data: populatedParent });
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
    delete updates.role;

    if (updates.email) {
      updates.email = updates.email.toLowerCase().trim();
    }
    if (updates.name) {
      updates.name = updates.name.trim();
    }
    if (updates.phone) {
      updates.phone = updates.phone.trim();
    }
    if (updates.address !== undefined) {
      updates.address = String(updates.address).trim();
    }
    if (typeof updates.isActive !== 'boolean' && updates.status) {
      updates.isActive = updates.status !== 'Inactive';
    }
    delete updates.status;

    if (Array.isArray(updates.linkedStudents)) {
      updates.linkedStudents = updates.linkedStudents.filter(isValidObjectId);
    }

    const parent = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'parent' },
      updates,
      { new: true, runValidators: true }
    ).populate('linkedStudents', 'name studentId class section vanPlate');

    if (!parent) {
      return res.status(404).json({ success: false, message: 'Parent not found.' });
    }

    if (Array.isArray(updates.linkedStudents)) {
      await Student.updateMany(
        { parentId: parent._id, _id: { $nin: updates.linkedStudents } },
        { $unset: { parentId: 1 } }
      );
      if (updates.linkedStudents.length > 0) {
        await Student.updateMany(
          { _id: { $in: updates.linkedStudents } },
          { parentId: parent._id, parentName: parent.name, parentPhone: parent.phone }
        );
      }
    } else if (updates.name || updates.phone) {
      await Student.updateMany(
        { parentId: parent._id },
        { parentName: parent.name, parentPhone: parent.phone }
      );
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

    await Student.updateMany({ parentId: parent._id }, { $unset: { parentId: 1 } });

    res.status(200).json({ success: true, message: 'Parent account removed.' });
  } catch (error) {
    next(error);
  }
};
