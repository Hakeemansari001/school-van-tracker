import Trip from '../models/Trip.js';
import Location from '../models/Location.js';

export const setupLocationSockets = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket.IO Client Connected]: ${socket.id}`);

    // Join room for a specific active trip (used by Parents & Drivers)
    socket.on('join_trip_room', (tripId) => {
      if (tripId) {
        socket.join(`trip_${tripId}`);
        console.log(`Socket ${socket.id} joined room: trip_${tripId}`);
      }
    });

    // Join admin fleet radar room (receives all active van telemetry)
    socket.on('join_admin_radar', () => {
      socket.join('admin_fleet_room');
      console.log(`Socket ${socket.id} joined admin_fleet_room`);
    });

    // Driver streams location update
    socket.on('driver_location_update', async (data) => {
      try {
        const { tripId, vanId, driverId, latitude, longitude, speed, heading, accuracy, timestamp } = data;

        if (!tripId || latitude === undefined || longitude === undefined) {
          return;
        }

        const telemetryPayload = {
          tripId,
          vanId,
          driverId,
          latitude,
          longitude,
          speed: speed || 0,
          heading: heading || 0,
          accuracy: accuracy || 5,
          timestamp: timestamp || new Date().toISOString(),
        };

        // 1. Broadcast immediately to parents in the trip room
        io.to(`trip_${tripId}`).emit('van_location_broadcast', telemetryPayload);

        // 2. Broadcast to admin fleet radar
        io.to('admin_fleet_room').emit('van_location_broadcast', telemetryPayload);

        // 3. Persist asynchronously to MongoDB
        try {
          await Trip.findByIdAndUpdate(tripId, {
            currentLocation: {
              lat: latitude,
              lng: longitude,
              speed: speed || 0,
              heading: heading || 0,
              accuracy: accuracy || 5,
              timestamp: new Date(),
            },
          });

          // Log coordinate trail in Location model
          await Location.create({
            driverId,
            vanId,
            tripId,
            latitude,
            longitude,
            speed,
            heading,
            accuracy,
            timestamp: new Date(),
          });
        } catch (dbErr) {
          console.error('[DB Telemetry Log Error]:', dbErr.message);
        }
      } catch (err) {
        console.error('[Socket Location Error]:', err.message);
      }
    });

    // Driver triggers SOS distress alert
    socket.on('driver_emergency_sos', async (data) => {
      try {
        const { tripId, vanPlate, driverName, reason, coords } = data;
        const sosPayload = {
          tripId,
          vanPlate,
          driverName,
          reason,
          coords,
          timestamp: new Date().toLocaleTimeString(),
        };

        // Broadcast high-priority alert to admin room
        io.to('admin_fleet_room').emit('emergency_sos_broadcast', sosPayload);
        io.to(`trip_${tripId}`).emit('emergency_sos_broadcast', sosPayload);
      } catch (err) {
        console.error('[Socket SOS Error]:', err.message);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO Client Disconnected]: ${socket.id}`);
    });
  });
};

export default setupLocationSockets;
