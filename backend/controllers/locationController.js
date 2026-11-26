import Location from '../models/Location.js';
import Trip from '../models/Trip.js';

// @desc    Update van GPS location (REST fallback for HTTP clients)
// @route   POST /api/locations
// @access  Private (Driver only)
export const updateLocation = async (req, res, next) => {
  try {
    const { tripId, vanId, latitude, longitude, accuracy, speed, heading } = req.body;

    if (!tripId || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ success: false, message: 'tripId, latitude, and longitude are required.' });
    }

    // Verify driver owns this trip
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Active trip not found.' });
    }

    if (req.user.role === 'driver' && trip.driverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized for this trip.' });
    }

    // 1. Update latest location in Trip model
    trip.currentLocation = {
      lat: latitude,
      lng: longitude,
      speed: speed || 0,
      heading: heading || 0,
      accuracy: accuracy || 5,
      timestamp: new Date(),
    };
    await trip.save();

    // 2. Append chronological log in Location collection
    const locationLog = await Location.create({
      driverId: req.user._id,
      vanId: vanId || trip.vanId,
      tripId,
      latitude,
      longitude,
      accuracy,
      speed,
      heading,
      timestamp: new Date(),
    });

    res.status(200).json({
      success: true,
      data: {
        currentLocation: trip.currentLocation,
        locationId: locationLog._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get latest location for a trip or van
// @route   GET /api/locations/latest/:tripId
// @access  Private
export const getLatestLocation = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.tripId).select('currentLocation status vanId driverId emergencyAlert');
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found.' });
    }
    res.status(200).json({ success: true, data: trip });
  } catch (error) {
    next(error);
  }
};

// @desc    Get historical route telemetry trail
// @route   GET /api/locations/history/:tripId
// @access  Private
export const getLocationHistory = async (req, res, next) => {
  try {
    const history = await Location.find({ tripId: req.params.tripId })
      .sort({ timestamp: 1 })
      .limit(300);

    res.status(200).json({ success: true, count: history.length, data: history });
  } catch (error) {
    next(error);
  }
};
