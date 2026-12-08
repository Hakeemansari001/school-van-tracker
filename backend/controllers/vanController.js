import mongoose from 'mongoose';
import Van from '../models/Van.js';
import User from '../models/User.js';
import Route from '../models/Route.js';

const isValidObjectId = (val) => Boolean(val && mongoose.Types.ObjectId.isValid(val));

const prepareVanPayload = async (body) => {
  const payload = { ...body };

  if (payload.registrationNumber) {
    payload.registrationNumber = String(payload.registrationNumber).trim().toUpperCase();
  }
  if (payload.model) {
    payload.model = String(payload.model).trim();
  }
  if (payload.capacity !== undefined) {
    payload.capacity = Number(payload.capacity);
  }

  if (isValidObjectId(payload.driverId)) {
    const driverDoc = await User.findById(payload.driverId).select('name');
    if (driverDoc) {
      payload.driverId = driverDoc._id;
      payload.driverName = driverDoc.name;
    } else {
      delete payload.driverId;
    }
  } else {
    payload.driverId = null;
    if (!payload.driverName) payload.driverName = 'Unassigned';
  }

  if (isValidObjectId(payload.routeId)) {
    const routeDoc = await Route.findById(payload.routeId).select('routeName');
    if (routeDoc) {
      payload.routeId = routeDoc._id;
      payload.routeName = routeDoc.routeName;
    } else {
      delete payload.routeId;
    }
  } else {
    payload.routeId = null;
    if (!payload.routeName) payload.routeName = 'Unassigned';
  }

  return payload;
};

// @desc    Get all vans
// @route   GET /api/vans
// @access  Private
export const getVans = async (req, res, next) => {
  try {
    const vans = await Van.find()
      .populate('driverId', 'name phone email licenseNumber')
      .populate('routeId', 'routeName totalDistance estimatedDuration')
      .sort({ createdAt: -1 });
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
    const payload = await prepareVanPayload(req.body);
    if (!payload.driverId) delete payload.driverId;
    if (!payload.routeId) delete payload.routeId;

    const van = await Van.create(payload);

    if (van.driverId) {
      await User.updateMany(
        { _id: { $ne: van.driverId }, role: 'driver', assignedVanId: van._id },
        { $unset: { assignedVanId: 1, assignedRouteId: 1 } }
      );
      await User.findByIdAndUpdate(van.driverId, {
        assignedVanId: van._id,
        ...(van.routeId ? { assignedRouteId: van.routeId } : {}),
      });
    }

    if (van.routeId) {
      await Route.findByIdAndUpdate(van.routeId, {
        assignedVan: van._id,
        ...(van.driverId ? { assignedDriver: van.driverId } : {}),
      });
    }

    const populatedVan = await Van.findById(van._id)
      .populate('driverId', 'name phone email licenseNumber')
      .populate('routeId', 'routeName totalDistance estimatedDuration');

    res.status(201).json({ success: true, data: populatedVan });
  } catch (error) {
    next(error);
  }
};

// @desc    Update van
// @route   PUT /api/vans/:id
// @access  Private (Admin)
export const updateVan = async (req, res, next) => {
  try {
    const payload = await prepareVanPayload(req.body);
    const updateDoc = { $set: {}, $unset: {} };

    for (const [key, val] of Object.entries(payload)) {
      if ((key === 'driverId' || key === 'routeId') && val === null) {
        updateDoc.$unset[key] = 1;
      } else {
        updateDoc.$set[key] = val;
      }
    }
    if (Object.keys(updateDoc.$unset).length === 0) delete updateDoc.$unset;

    const van = await Van.findByIdAndUpdate(req.params.id, updateDoc, {
      new: true,
      runValidators: true,
    })
      .populate('driverId', 'name phone email licenseNumber')
      .populate('routeId', 'routeName totalDistance estimatedDuration');

    if (!van) {
      return res.status(404).json({ success: false, message: 'Van not found.' });
    }

    await User.updateMany(
      {
        role: 'driver',
        assignedVanId: van._id,
        ...(van.driverId ? { _id: { $ne: van.driverId._id } } : {}),
      },
      { $unset: { assignedVanId: 1, assignedRouteId: 1 } }
    );

    if (van.driverId) {
      await User.findByIdAndUpdate(van.driverId._id, {
        assignedVanId: van._id,
        ...(van.routeId ? { assignedRouteId: van.routeId._id } : {}),
      });
    }

    if (van.routeId) {
      await Route.findByIdAndUpdate(van.routeId._id, {
        assignedVan: van._id,
        ...(van.driverId ? { assignedDriver: van.driverId._id } : {}),
      });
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
    await Route.updateMany({ assignedVan: req.params.id }, { $unset: { assignedVan: 1 } });
    res.status(200).json({ success: true, message: 'Van removed successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Allow assigned driver to update van fuel level / road status
// @route   PUT /api/vans/:id/driver-status
// @access  Private (Driver / Admin)
export const updateVanDriverStatus = async (req, res, next) => {
  try {
    const van = await Van.findById(req.params.id);
    if (!van) {
      return res.status(404).json({ success: false, message: 'Van not found.' });
    }

    if (
      req.user.role === 'driver' &&
      van.driverId?.toString() !== req.user._id.toString() &&
      req.user.assignedVanId?.toString() !== van._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this vehicle.' });
    }

    if (req.body.fuelLevel !== undefined) {
      van.fuelLevel = String(req.body.fuelLevel).trim();
    }
    if (req.body.status && ['active', 'maintenance'].includes(req.body.status)) {
      van.status = req.body.status;
    }

    await van.save();

    const populatedVan = await Van.findById(van._id)
      .populate('driverId', 'name phone email licenseNumber')
      .populate('routeId', 'routeName totalDistance estimatedDuration');

    res.status(200).json({ success: true, data: populatedVan });
  } catch (error) {
    next(error);
  }
};
