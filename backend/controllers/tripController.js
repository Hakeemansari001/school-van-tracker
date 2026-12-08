import Trip from '../models/Trip.js';
import Van from '../models/Van.js';
import User from '../models/User.js';
import Route from '../models/Route.js';
import Notification from '../models/Notification.js';

const populateTripQuery = (query) =>
  query
    .populate('vanId', 'registrationNumber model capacity fuelLevel status lastMaintenance insuranceExpiry')
    .populate('driverId', 'name phone email licenseNumber rating')
    .populate('routeId', 'routeName schoolLocation pickupPoints pathCoordinates totalDistance estimatedDuration');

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

    const trips = await populateTripQuery(Trip.find(filter)).sort({ startTime: -1 });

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
    let vanId = driver.assignedVanId;
    let routeId = driver.assignedRouteId;

    if (vanId && !routeId) {
      const vanDoc = await Van.findById(vanId).select('routeId');
      if (vanDoc?.routeId) routeId = vanDoc.routeId;
    }
    if (!vanId) {
      const vanDoc = await Van.findOne({ driverId: driver._id }).select('_id routeId');
      if (vanDoc) {
        vanId = vanDoc._id;
        if (!routeId && vanDoc.routeId) routeId = vanDoc.routeId;
      }
    }
    if (!routeId) {
      const routeDoc = await Route.findOne({ assignedDriver: driver._id }).select('_id');
      if (routeDoc) routeId = routeDoc._id;
    }

    if (!vanId || !routeId) {
      return res.status(400).json({
        success: false,
        message: 'Driver is not currently assigned to a van or route. Contact admin.',
      });
    }

    // Check if an active trip already exists for this driver
    const existingTrip = await populateTripQuery(
      Trip.findOne({
        driverId: driver._id,
        status: { $in: ['In Progress', 'Paused'] },
      })
    );

    if (existingTrip) {
      if (existingTrip.status === 'Paused') {
        existingTrip.status = 'In Progress';
        await existingTrip.save();
      }
      return res.status(200).json({
        success: true,
        message: 'Active trip resumed.',
        data: existingTrip,
      });
    }

    const routeDoc = await Route.findById(routeId);
    const defaultLat = routeDoc?.schoolLocation?.lat || 27.84176;
    const defaultLng = routeDoc?.schoolLocation?.lng || 69.268575;

    if (routeDoc && Array.isArray(routeDoc.pickupPoints)) {
      routeDoc.pickupPoints.forEach((pt) => {
        pt.completed = false;
      });
      await routeDoc.save();
    }

    const trip = await Trip.create({
      vanId,
      driverId: driver._id,
      routeId,
      status: 'In Progress',
      startTime: new Date(),
      currentLocation: req.body.initialLocation || {
        lat: defaultLat,
        lng: defaultLng,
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
      message: `${driver.name} has started the route run (${routeDoc?.routeName || 'School Van Route'}).`,
      type: 'info',
      relatedTripId: trip._id,
    });

    const populatedTrip = await populateTripQuery(Trip.findById(trip._id));

    res.status(201).json({ success: true, message: 'Trip started successfully.', data: populatedTrip });
  } catch (error) {
    next(error);
  }
};

// @desc    Update trip status (Pause, Resume, End)
// @route   PUT /api/trips/:id/status
// @access  Private (Driver / Admin)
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

    const populatedTrip = await populateTripQuery(Trip.findById(trip._id));

    res.status(200).json({ success: true, message: `Trip status updated to ${status}.`, data: populatedTrip });
  } catch (error) {
    next(error);
  }
};

// @desc    Trigger emergency SOS for trip
// @route   POST /api/trips/:id/sos
// @access  Private (Driver only)
export const triggerEmergencySOS = async (req, res, next) => {
  try {
    const { reason, note, coords } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found.' });
    }

    if (req.user.role === 'driver' && trip.driverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to trigger SOS for this trip.' });
    }

    const combinedReason = note?.trim()
      ? `${reason || 'Emergency Distress Signal'} — ${note.trim()}`
      : reason || 'Emergency Distress Signal';

    const sosCoords = {
      lat: coords?.lat ?? trip.currentLocation?.lat ?? 27.874,
      lng: coords?.lng ?? trip.currentLocation?.lng ?? 69.2925,
    };

    trip.emergencyAlert = {
      isTriggered: true,
      reason: combinedReason,
      timestamp: new Date(),
      coords: sosCoords,
    };
    await trip.save();

    // High priority admin alert
    await Notification.create({
      recipientRole: 'admin',
      title: 'EMERGENCY SOS ALERT',
      message: `${req.user.name} reported: "${combinedReason}" at coordinates [${sosCoords.lat.toFixed(4)}, ${sosCoords.lng.toFixed(4)}].`,
      type: 'danger',
      relatedTripId: trip._id,
    });

    const populatedTrip = await populateTripQuery(Trip.findById(trip._id));

    res.status(200).json({
      success: true,
      message: 'Emergency SOS alert recorded and dispatched to admin.',
      data: populatedTrip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resolve/clear emergency SOS on trip
// @route   PUT /api/trips/:id/sos/resolve
// @access  Private (Driver / Admin)
export const resolveEmergencySOS = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found.' });
    }

    if (req.user.role === 'driver' && trip.driverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to resolve SOS for this trip.' });
    }

    trip.emergencyAlert = {
      isTriggered: false,
      reason: trip.emergencyAlert?.reason || '',
      timestamp: new Date(),
      coords: trip.emergencyAlert?.coords || trip.currentLocation,
    };
    await trip.save();

    await Notification.create({
      recipientRole: 'admin',
      title: 'Emergency SOS Resolved',
      message: `${req.user.name} marked the emergency SOS alert as resolved.`,
      type: 'success',
      relatedTripId: trip._id,
    });

    const populatedTrip = await populateTripQuery(Trip.findById(trip._id));

    res.status(200).json({
      success: true,
      message: 'Emergency SOS cleared.',
      data: populatedTrip,
    });
  } catch (error) {
    next(error);
  }
};
