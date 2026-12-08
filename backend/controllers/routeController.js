import mongoose from 'mongoose';
import Route from '../models/Route.js';
import Van from '../models/Van.js';
import User from '../models/User.js';

const isValidObjectId = (val) => Boolean(val && mongoose.Types.ObjectId.isValid(val));

const sanitizeRoutePayload = (body) => {
  const payload = { ...body };

  if (payload.routeName) {
    payload.routeName = String(payload.routeName).trim();
  }

  if (Array.isArray(payload.pickupPoints)) {
    payload.pickupPoints = payload.pickupPoints.map((pt) => ({
      name: String(pt.name || '').trim(),
      lat: Number(pt.lat),
      lng: Number(pt.lng),
      time: String(pt.time || '07:15 AM').trim(),
      students: Array.isArray(pt.students)
        ? pt.students.map((s) => String(s).trim()).filter(Boolean)
        : [],
      completed: Boolean(pt.completed),
    }));
  }

  if (Array.isArray(payload.pathCoordinates)) {
    payload.pathCoordinates = payload.pathCoordinates
      .filter((c) => Array.isArray(c) && c.length >= 2)
      .map(([lat, lng]) => [Number(lat), Number(lng)]);
  }

  if (payload.assignedVan !== undefined) {
    payload.assignedVan = isValidObjectId(payload.assignedVan) ? payload.assignedVan : null;
  }
  if (payload.assignedDriver !== undefined) {
    payload.assignedDriver = isValidObjectId(payload.assignedDriver) ? payload.assignedDriver : null;
  }

  return payload;
};

// @desc    Get all routes
// @route   GET /api/routes
// @access  Private
export const getRoutes = async (req, res, next) => {
  try {
    const routes = await Route.find()
      .populate('assignedVan', 'registrationNumber model')
      .populate('assignedDriver', 'name phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: routes.length, data: routes });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single route
// @route   GET /api/routes/:id
// @access  Private
export const getRouteById = async (req, res, next) => {
  try {
    const route = await Route.findById(req.params.id)
      .populate('assignedVan')
      .populate('assignedDriver');

    if (!route) {
      return res.status(404).json({ success: false, message: 'Route not found.' });
    }

    res.status(200).json({ success: true, data: route });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new route
// @route   POST /api/routes
// @access  Private (Admin)
export const createRoute = async (req, res, next) => {
  try {
    const payload = sanitizeRoutePayload(req.body);
    if (!payload.assignedVan) delete payload.assignedVan;
    if (!payload.assignedDriver) delete payload.assignedDriver;

    const route = await Route.create(payload);

    if (route.assignedVan) {
      await Van.updateMany(
        { _id: { $ne: route.assignedVan }, routeId: route._id },
        { $unset: { routeId: 1, routeName: 1 } }
      );
      await Van.findByIdAndUpdate(route.assignedVan, { routeId: route._id, routeName: route.routeName });
    }
    if (route.assignedDriver) {
      await User.updateMany(
        { _id: { $ne: route.assignedDriver }, role: 'driver', assignedRouteId: route._id },
        { $unset: { assignedRouteId: 1 } }
      );
      await User.findByIdAndUpdate(route.assignedDriver, { assignedRouteId: route._id });
    }

    const populatedRoute = await Route.findById(route._id)
      .populate('assignedVan', 'registrationNumber model')
      .populate('assignedDriver', 'name phone');

    res.status(201).json({ success: true, data: populatedRoute });
  } catch (error) {
    next(error);
  }
};

// @desc    Update route
// @route   PUT /api/routes/:id
// @access  Private (Admin)
export const updateRoute = async (req, res, next) => {
  try {
    const payload = sanitizeRoutePayload(req.body);
    const updateDoc = { $set: {}, $unset: {} };

    for (const [key, val] of Object.entries(payload)) {
      if ((key === 'assignedVan' || key === 'assignedDriver') && val === null) {
        updateDoc.$unset[key] = 1;
      } else {
        updateDoc.$set[key] = val;
      }
    }
    if (Object.keys(updateDoc.$unset).length === 0) delete updateDoc.$unset;

    const route = await Route.findByIdAndUpdate(req.params.id, updateDoc, {
      new: true,
      runValidators: true,
    })
      .populate('assignedVan', 'registrationNumber model')
      .populate('assignedDriver', 'name phone');

    if (!route) {
      return res.status(404).json({ success: false, message: 'Route not found.' });
    }

    await Van.updateMany(
      {
        routeId: route._id,
        ...(route.assignedVan ? { _id: { $ne: route.assignedVan._id } } : {}),
      },
      { $unset: { routeId: 1, routeName: 1 } }
    );
    if (route.assignedVan) {
      await Van.findByIdAndUpdate(route.assignedVan._id, {
        routeId: route._id,
        routeName: route.routeName,
      });
    }

    await User.updateMany(
      {
        role: 'driver',
        assignedRouteId: route._id,
        ...(route.assignedDriver ? { _id: { $ne: route.assignedDriver._id } } : {}),
      },
      { $unset: { assignedRouteId: 1 } }
    );
    if (route.assignedDriver) {
      await User.findByIdAndUpdate(route.assignedDriver._id, { assignedRouteId: route._id });
    }

    res.status(200).json({ success: true, data: route });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle pickup stop completion status
// @route   PUT /api/routes/:id/stops/:stopIndex
// @access  Private (Driver / Admin)
export const toggleRouteStop = async (req, res, next) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ success: false, message: 'Route not found.' });
    }

    if (
      req.user.role === 'driver' &&
      route.assignedDriver &&
      route.assignedDriver.toString() !== req.user._id.toString() &&
      req.user.assignedRouteId?.toString() !== route._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to update stops on this route.' });
    }

    const idx = Number(req.params.stopIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= route.pickupPoints.length) {
      return res.status(400).json({ success: false, message: 'Invalid stop index.' });
    }

    const nextCompleted =
      typeof req.body?.completed === 'boolean'
        ? req.body.completed
        : !route.pickupPoints[idx].completed;

    route.pickupPoints[idx].completed = nextCompleted;
    await route.save();

    const populatedRoute = await Route.findById(route._id)
      .populate('assignedVan', 'registrationNumber model')
      .populate('assignedDriver', 'name phone');

    res.status(200).json({
      success: true,
      message: `Stop "${route.pickupPoints[idx].name}" marked as ${nextCompleted ? 'completed' : 'pending'}.`,
      data: populatedRoute,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete route
// @route   DELETE /api/routes/:id
// @access  Private (Admin)
export const deleteRoute = async (req, res, next) => {
  try {
    const route = await Route.findByIdAndDelete(req.params.id);
    if (!route) {
      return res.status(404).json({ success: false, message: 'Route not found.' });
    }

    await Van.updateMany({ routeId: req.params.id }, { $unset: { routeId: 1, routeName: 1 } });
    await User.updateMany({ assignedRouteId: req.params.id }, { $unset: { assignedRouteId: 1 } });

    res.status(200).json({ success: true, message: 'Route removed successfully.' });
  } catch (error) {
    next(error);
  }
};
