import mongoose from 'mongoose';
import User from '../models/User.js';
import Van from '../models/Van.js';

const isValidObjectId = (val) => Boolean(val && mongoose.Types.ObjectId.isValid(val));

const resolveVanRelation = async (assignedVanId, assignedVan) => {
  if (isValidObjectId(assignedVanId)) {
    const vanDoc = await Van.findById(assignedVanId);
    if (vanDoc) {
      return { vanId: vanDoc._id, routeId: vanDoc.routeId || undefined };
    }
  }

  if (assignedVan && typeof assignedVan === 'string' && assignedVan.trim() && assignedVan !== 'Unassigned') {
    const vanDoc = await Van.findOne({ registrationNumber: assignedVan.trim().toUpperCase() });
    if (vanDoc) {
      return { vanId: vanDoc._id, routeId: vanDoc.routeId || undefined };
    }
  }

  return { vanId: undefined, routeId: undefined };
};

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
    const {
      name,
      email,
      password,
      phone,
      licenseNumber,
      assignedVanId,
      assignedVan,
      status,
      isActive,
      rating,
      profileImage,
    } = req.body;

    const normalizedEmail = email?.toLowerCase().trim();
    if (!normalizedEmail) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    const { vanId: resolvedVanId, routeId: resolvedRouteId } = await resolveVanRelation(assignedVanId, assignedVan);
    const activeFlag = typeof isActive === 'boolean' ? isActive : status !== 'Inactive';

    const driver = await User.create({
      name: name?.trim(),
      email: normalizedEmail,
      password: password?.trim() || 'Driver@123',
      phone: phone?.trim(),
      role: 'driver',
      licenseNumber: licenseNumber?.trim(),
      assignedVanId: resolvedVanId,
      assignedRouteId: resolvedRouteId,
      isActive: activeFlag,
      ...(rating !== undefined ? { rating: Number(rating) } : {}),
      ...(profileImage ? { profileImage } : {}),
    });

    if (resolvedVanId) {
      await User.updateMany(
        { _id: { $ne: driver._id }, role: 'driver', assignedVanId: resolvedVanId },
        { $unset: { assignedVanId: 1, assignedRouteId: 1 } }
      );
      await Van.findByIdAndUpdate(resolvedVanId, { driverId: driver._id, driverName: driver.name });
    }

    const populatedDriver = await User.findById(driver._id)
      .populate('assignedVanId', 'registrationNumber model capacity')
      .populate('assignedRouteId', 'routeName');

    res.status(201).json({ success: true, data: populatedDriver });
  } catch (error) {
    next(error);
  }
};

// @desc    Update driver
// @route   PUT /api/drivers/:id
// @access  Private (Admin / Driver self for phone)
export const updateDriver = async (req, res, next) => {
  try {
    if (req.user.role === 'driver' && req.params.id !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Drivers can only update their own profile.' });
    }

    const updates =
      req.user.role === 'driver'
        ? {
            ...(req.body.phone !== undefined ? { phone: String(req.body.phone).trim() } : {}),
            ...(req.body.profileImage !== undefined ? { profileImage: String(req.body.profileImage).trim() } : {}),
          }
        : { ...req.body };

    delete updates.password; // Use updatepassword endpoint
    delete updates.role;
    delete updates._id;
    delete updates.id;

    if (updates.email) {
      updates.email = updates.email.toLowerCase().trim();
      const duplicate = await User.findOne({ email: updates.email, _id: { $ne: req.params.id } });
      if (duplicate) {
        return res.status(400).json({ success: false, message: 'User with this email already exists.' });
      }
    }

    if (updates.status !== undefined) {
      updates.isActive = updates.status !== 'Inactive';
      delete updates.status;
    }

    const unsetFields = {};
    const hasVanChange = req.body.assignedVanId !== undefined || req.body.assignedVan !== undefined;
    const explicitlyUnassigned =
      req.body.assignedVan === 'Unassigned' ||
      ((req.body.assignedVanId === '' || req.body.assignedVanId === null) && !req.body.assignedVan);

    if (hasVanChange) {
      if (explicitlyUnassigned) {
        delete updates.assignedVanId;
        delete updates.assignedRouteId;
        unsetFields.assignedVanId = 1;
        unsetFields.assignedRouteId = 1;
      } else {
        const { vanId: resolvedVanId, routeId: resolvedRouteId } = await resolveVanRelation(
          req.body.assignedVanId,
          req.body.assignedVan
        );
        if (resolvedVanId) {
          updates.assignedVanId = resolvedVanId;
          if (resolvedRouteId) {
            updates.assignedRouteId = resolvedRouteId;
          }
        } else {
          delete updates.assignedVanId;
        }
      }
    }
    delete updates.assignedVan;

    const updateQuery = Object.keys(unsetFields).length > 0
      ? { $set: updates, $unset: unsetFields }
      : updates;

    const driver = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'driver' },
      updateQuery,
      { new: true, runValidators: true }
    )
      .populate('assignedVanId', 'registrationNumber model capacity')
      .populate('assignedRouteId', 'routeName');

    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found.' });
    }

    if (explicitlyUnassigned) {
      await Van.updateMany({ driverId: driver._id }, { $unset: { driverId: 1, driverName: 1 } });
    } else if (driver.assignedVanId) {
      await User.updateMany(
        { _id: { $ne: driver._id }, role: 'driver', assignedVanId: driver.assignedVanId._id },
        { $unset: { assignedVanId: 1, assignedRouteId: 1 } }
      );
      await Van.updateMany(
        { driverId: driver._id, _id: { $ne: driver.assignedVanId._id } },
        { $unset: { driverId: 1, driverName: 1 } }
      );
      await Van.findByIdAndUpdate(driver.assignedVanId._id, {
        driverId: driver._id,
        driverName: driver.name,
      });
    } else if (req.body.name) {
      await Van.updateMany({ driverId: driver._id }, { driverName: driver.name });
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
