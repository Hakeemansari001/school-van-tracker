import Van from '../models/Van.js';
import User from '../models/User.js';

// @desc    Get all vans
// @route   GET /api/vans
// @access  Private
export const getVans = async (req, res, next) => {
  try {
    const vans = await Van.find().populate('driverId', 'name phone email licenseNumber').populate('routeId');
    res.status(200).json({ success: true, count: vans.length, data: vans });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single van
// @route   GET /api/vans/:id
// @access  Private
export const getVanById = async (req, res, next) => {
  try {
    const van = await Van.findById(req.params.id)
      .populate('driverId')
      .populate('routeId');

    if (!van) {
      return res.status(404).json({ success: false, message: 'Van not found.' });
    }

    res.status(200).json({ success: true, data: van });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new van
// @route   POST /api/vans
// @access  Private (Admin)
export const createVan = async (req, res, next) => {
  try {
    const van = await Van.create(req.body);

    if (van.driverId) {
      await User.findByIdAndUpdate(van.driverId, { assignedVanId: van._id });
    }

    res.status(201).json({ success: true, data: van });
  } catch (error) {
    next(error);
  }
};

// @desc    Update van
// @route   PUT /api/vans/:id
// @access  Private (Admin)
export const updateVan = async (req, res, next) => {
  try {
    const van = await Van.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!van) {
      return res.status(404).json({ success: false, message: 'Van not found.' });
    }

    if (req.body.driverId) {
      await User.findByIdAndUpdate(req.body.driverId, { assignedVanId: van._id });
    }

    res.status(200).json({ success: true, data: van });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete van
// @route   DELETE /api/vans/:id
// @access  Private (Admin)
export const deleteVan = async (req, res, next) => {
  try {
    const van = await Van.findByIdAndDelete(req.params.id);
    if (!van) {
      return res.status(404).json({ success: false, message: 'Van not found.' });
    }

    await User.updateMany({ assignedVanId: req.params.id }, { $unset: { assignedVanId: 1 } });
    res.status(200).json({ success: true, message: 'Van removed successfully.' });
  } catch (error) {
    next(error);
  }
};
