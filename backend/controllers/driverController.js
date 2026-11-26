import User from '../models/User.js';
import Van from '../models/Van.js';

// @desc    Get all drivers
// @route   GET /api/drivers
// @access  Private (Admin)
export const getDrivers = async (req, res, next) => {
  try {
    const drivers = await User.find({ role: 'driver' })
      .populate('assignedVanId', 'registrationNumber model capacity')
      .populate('assignedRouteId', 'routeName');

    res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single driver
// @route   GET /api/drivers/:id
// @access  Private (Admin / Driver self)
export const getDriverById = async (req, res, next) => {
  try {
    const driver = await User.findOne({ _id: req.params.id, role: 'driver' })
      .populate('assignedVanId')
      .populate('assignedRouteId');

    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found.' });
    }

    res.status(200).json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Create driver account
// @route   POST /api/drivers
// @access  Private (Admin)
export const createDriver = async (req, res, next) => {
  try {
    const { name, email, password, phone, licenseNumber, assignedVanId } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    const driver = await User.create({
      name,
      email,
      password: password || 'Driver@123',
      phone,
      role: 'driver',
      licenseNumber,
      assignedVanId,
    });

    if (assignedVanId) {
      await Van.findByIdAndUpdate(assignedVanId, { driverId: driver._id, driverName: driver.name });
    }

    res.status(201).json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Update driver
// @route   PUT /api/drivers/:id
// @access  Private (Admin / Driver self for phone)
export const updateDriver = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    delete updates.password; // Use updatepassword endpoint

    const driver = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'driver' },
      updates,
      { new: true, runValidators: true }
    );

    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found.' });
    }

    if (req.body.assignedVanId) {
      await Van.findByIdAndUpdate(req.body.assignedVanId, { driverId: driver._id, driverName: driver.name });
    }

    res.status(200).json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete driver
// @route   DELETE /api/drivers/:id
// @access  Private (Admin)
export const deleteDriver = async (req, res, next) => {
  try {
    const driver = await User.findOneAndDelete({ _id: req.params.id, role: 'driver' });
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found.' });
    }

    // Unassign van
    await Van.updateMany({ driverId: driver._id }, { $unset: { driverId: 1, driverName: 1 } });

    res.status(200).json({ success: true, message: 'Driver deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
