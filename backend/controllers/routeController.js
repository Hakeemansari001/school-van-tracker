import Route from '../models/Route.js';
import Van from '../models/Van.js';
import User from '../models/User.js';

// @desc    Get all routes
// @route   GET /api/routes
// @access  Private
export const getRoutes = async (req, res, next) => {
  try {
    const routes = await Route.find()
      .populate('assignedVan', 'registrationNumber model')
      .populate('assignedDriver', 'name phone');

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
    const route = await Route.create(req.body);

    if (route.assignedVan) {
      await Van.findByIdAndUpdate(route.assignedVan, { routeId: route._id, routeName: route.routeName });
    }
    if (route.assignedDriver) {
      await User.findByIdAndUpdate(route.assignedDriver, { assignedRouteId: route._id });
    }

    res.status(201).json({ success: true, data: route });
  } catch (error) {
    next(error);
  }
};

// @desc    Update route
// @route   PUT /api/routes/:id
// @access  Private (Admin)
export const updateRoute = async (req, res, next) => {
  try {
    const route = await Route.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!route) {
      return res.status(404).json({ success: false, message: 'Route not found.' });
    }

    res.status(200).json({ success: true, data: route });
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
