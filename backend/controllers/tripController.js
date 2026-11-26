import Trip from '../models/Trip.js';
import Van from '../models/Van.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Get all trips (or active trips)
// @route   GET /api/trips
// @access  Private
export const getTrips = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.vanId) {
      filter.vanId = req.query.vanId;
    }
    if (req.user.role === 'driver') {
      filter.driverId = req.user._id;
    }

    const trips = await Trip.find(filter)
      .populate('vanId', 'registrationNumber model capacity')
      .populate('driverId', 'name phone')
      .populate('routeId', 'routeName schoolLocation pickupPoints')
      .sort({ startTime: -1 });

    res.status(200).json({ success: true, count: trips.length, data: trips });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single trip
// @route   GET /api/trips/:id
// @access  Private
export const getTripById = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('vanId')
      .populate('driverId', 'name phone email licenseNumber')
      .populate('routeId');

    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found.' });
    }

    res.status(200).json({ success: true, data: trip });
  } catch (error) {
    next(error);
  }
};

// @desc    Start a new trip
// @route   POST /api/trips/start
// @access  Private (Driver only)
export const startTrip = async (req, res, next) => {
  try {
    const driver = req.user;
    if (!driver.assignedVanId || !driver.assignedRouteId) {
      return res.status(400).json({
        success: false,
        message: 'Driver is not currently assigned to a van or route. Contact admin.',
      });
    }

    // Check if an active trip already exists for this driver
    const existingTrip = await Trip.findOne({
      driverId: driver._id,
      status: { $in: ['In Progress', 'Paused'] },
    });

    if (existingTrip) {
      return res.status(200).json({
        success: true,
        message: 'Active trip resumed.',
        data: existingTrip,
      });
    }

    const trip = await Trip.create({
      vanId: driver.assignedVanId,
      driverId: driver._id,
      routeId: driver.assignedRouteId,
      status: 'In Progress',
      startTime: new Date(),
      currentLocation: req.body.initialLocation || {
        lat: 33.6844,
        lng: 73.0479,
        speed: 0,
        heading: 0,
        accuracy: 5,
        timestamp: new Date(),
      },
    });

    // Create system notification
    await Notification.create({
      recipientRole: 'all',
      title: 'School Van Trip Commenced',
      message: `Van has started its morning route run.`,
      type: 'info',
      relatedTripId: trip._id,
    });

    res.status(201).json({ success: true, message: 'Trip started successfully.', data: trip });
  } catch (error) {
    next(error);
  }
};

// @desc    Update trip status (Pause, Resume, End)
// @route   PUT /api/trips/:id/status
// @access  Private (Driver only)
export const updateTripStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['In Progress', 'Paused', 'Completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid trip status.' });
    }

    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found.' });
    }

    // Ensure driver owns this trip
    if (req.user.role === 'driver' && trip.driverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to control this trip.' });
    }

    trip.status = status;
    if (status === 'Completed') {
      trip.endTime = new Date();
    }
    await trip.save();

    res.status(200).json({ success: true, message: `Trip status updated to ${status}.`, data: trip });
  } catch (error) {
    next(error);
  }
};

// @desc    Trigger emergency SOS for trip
// @route   POST /api/trips/:id/sos
// @access  Private (Driver only)
export const triggerEmergencySOS = async (req, res, next) => {
  try {
    const { reason, coords } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found.' });
    }

    trip.emergencyAlert = {
      isTriggered: true,
      reason: reason || 'Emergency Distress Signal',
      timestamp: new Date(),
      coords: coords || { lat: trip.currentLocation.lat, lng: trip.currentLocation.lng },
    };
    await trip.save();

    // High priority admin alert
    await Notification.create({
      recipientRole: 'admin',
      title: 'EMERGENCY SOS ALERT',
      message: `Van driver reported: "${reason || 'Emergency incident'}" at coordinates [${trip.currentLocation.lat}, ${trip.currentLocation.lng}].`,
      type: 'danger',
      relatedTripId: trip._id,
    });

    res.status(200).json({
      success: true,
      message: 'Emergency SOS alert recorded and dispatched to admin.',
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};
