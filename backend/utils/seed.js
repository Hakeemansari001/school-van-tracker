import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

import User from '../models/User.js';
import Student from '../models/Student.js';
import Van from '../models/Van.js';
import Route from '../models/Route.js';
import Trip from '../models/Trip.js';
import Attendance from '../models/Attendance.js';
import Location from '../models/Location.js';
import Notification from '../models/Notification.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/school_van_tracker';
    await mongoose.connect(mongoUri);
    console.log('[Seed]: Connected to MongoDB at', mongoUri);

    // 1. Drop database to ensure stale indexes are removed
    await mongoose.connection.db.dropDatabase();
    console.log('[Seed]: Dropped previous database.');

    // 2. Create Users
    // Admin (School Principal / Transport Manager)
    const adminUser = await User.create({
      name: 'Sir Ghulam Mustafa Mahar',
      email: 'admin@schoolvan.edu',
      password: 'Admin@123',
      phone: '+92 300 1234567',
      role: 'admin',
      profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    });

    // Driver 1 (Ghotki to Adilpur Route Van)
    const driver1 = await User.create({
      name: 'Ustad Abdul Rasheed Chachar',
      email: 'driver.robert@schoolvan.edu', // kept demo login email for convenience
      password: 'Driver@123',
      phone: '+92 301 9876543',
      role: 'driver',
      licenseNumber: 'DL-GHK-88912',
      profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250',
      rating: 4.9,
    });

    // Driver 2 (City Campus Shuttle)
    const driver2 = await User.create({
      name: 'Muhammad Tariq Kalwar',
      email: 'tariq.m@schoolvan.edu',
      password: 'Driver@123',
      phone: '+92 302 4567890',
      role: 'driver',
      licenseNumber: 'DL-GHK-77210',
      profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250',
      rating: 4.8,
    });

    // Parents living along the Ghotki - Adilpur corridor
    // Parent 1 (Bhittai Abad / Ghotki Stop)
    const parent1 = await User.create({
      name: 'Sardar Ali Nawaz Mahar',
      email: 'parent.sarah@gmail.com', // kept demo login email for convenience
      password: 'Parent@123',
      phone: '+92 303 1122334',
      role: 'parent',
      address: 'Near Bhittai Abad, Ghotki',
      profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250',
    });

    // Parent 2 (Station Road / Pir Qadir Shah)
    const parent2 = await User.create({
      name: 'Dr. Shahmeer Ahmed Jamro',
      email: 'elena.rostova@gmail.com',
      password: 'Parent@123',
      phone: '+92 304 2233445',
      role: 'parent',
      address: 'Pir Qadir Shah Stop, Main Road Ghotki',
      profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250',
    });

    // Parent 3 (Adilpur Town)
    const parent3 = await User.create({
      name: 'Wadero Bashir Ahmed Soomro',
      email: 'm.chang@outlook.com',
      password: 'Parent@123',
      phone: '+92 305 3344556',
      role: 'parent',
      address: 'Main Bazaar Chowk, Adilpur',
      profileImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=250',
    });

    // 3. Create Vans
    const van1 = await Van.create({
      registrationNumber: 'GS-2024-GHOTKI',
      model: 'Toyota HiAce Commuter (22 Seater)',
      capacity: 22,
      driverId: driver1._id,
      driverName: driver1.name,
      fuelLevel: '85%',
      status: 'active',
      lastMaintenance: '2026-11-20',
      insuranceExpiry: '2027-08-30',
    });

    const van2 = await Van.create({
      registrationNumber: 'GS-2024-ADILPUR',
      model: 'Toyota Coaster AC Minibus',
      capacity: 26,
      driverId: driver2._id,
      driverName: driver2.name,
      fuelLevel: '78%',
      status: 'active',
      lastMaintenance: '2026-11-15',
      insuranceExpiry: '2027-07-20',
    });

    // 4. Create the Ghotki to Adilpur Route with intermediate stops
    const ghotkiAdilpurRoute = await Route.create({
      routeName: 'Jeejal Aman School Ghotki to Adilpur Route',
      assignedVan: van1._id,
      assignedDriver: driver1._id,
      schoolLocation: {
        name: 'Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)',
        lat: 27.84176,
        lng: 69.268575,
      },
      pickupPoints: [
        {
          name: 'Stop 1: Bhittai Abad Chowk (Ghotki)',
          lat: 27.8485,
          lng: 69.2735,
          students: ['Ali Raza Mahar', 'Fatima Mahar'],
          time: '07:15 AM',
        },
        {
          name: 'Stop 2: Station Road / Main Ghotki Bypass',
          lat: 27.8590,
          lng: 69.2820,
          students: ['Bilal Ahmed Jamro', 'Zoya Chachar'],
          time: '07:22 AM',
        },
        {
          name: 'Stop 3: Pir Qadir Shah Link Road',
          lat: 27.8740,
          lng: 69.2925,
          students: ['Hamza Kalwar'],
          time: '07:30 AM',
        },
        {
          name: 'Stop 4: Mahar & Jamra Village Stop',
          lat: 27.8950,
          lng: 69.3030,
          students: ['Zainab Bibi', 'Ayan Ali Mahar'],
          time: '07:38 AM',
        },
        {
          name: 'Stop 5: Qadirpur Link Chowk',
          lat: 27.9150,
          lng: 69.3110,
          students: ['Daniyal Abbasi'],
          time: '07:45 AM',
        },
        {
          name: 'Stop 6: Adilpur Main Bazaar & Bus Stop (Last Stop)',
          lat: 27.9383133,
          lng: 69.3190425,
          students: ['Sara Soomro', 'Umair Soomro'],
          time: '07:55 AM',
        },
      ],
      pathCoordinates: [
        [27.84176, 69.268575], // Jeejal Aman School Gate
        [27.8485, 69.2735],   // Stop 1: Bhittai Abad
        [27.8540, 69.2780],
        [27.8590, 69.2820],   // Stop 2: Station Road
        [27.8660, 69.2870],
        [27.8740, 69.2925],   // Stop 3: Pir Qadir Shah
        [27.8840, 69.2975],
        [27.8950, 69.3030],   // Stop 4: Jamra Stop
        [27.9050, 69.3070],
        [27.9150, 69.3110],   // Stop 5: Qadirpur Link
        [27.9260, 69.3150],
        [27.9383133, 69.3190425], // Stop 6: Adilpur Town Last Stop
      ],
      totalDistance: '14.2 km',
      estimatedDuration: '35 mins',
    });

    // Update Drivers and Vans
    driver1.assignedVanId = van1._id;
    driver1.assignedRouteId = ghotkiAdilpurRoute._id;
    await driver1.save();

    van1.routeId = ghotkiAdilpurRoute._id;
    van1.routeName = ghotkiAdilpurRoute.routeName;
    await van1.save();

    // 5. Create Students placed along each stop (1 to 2 students per stop)
    // Stop 1 Students
    const std1 = await Student.create({
      name: 'Ali Raza Mahar',
      studentId: 'STU-JAP-001',
      class: 'Grade 8',
      section: 'A',
      photo: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&q=80&w=200',
      parentId: parent1._id,
      parentName: parent1.name,
      parentPhone: parent1.phone,
      vanId: van1._id,
      vanPlate: van1.registrationNumber,
      routeId: ghotkiAdilpurRoute._id,
      pickupAddress: 'Stop 1: Bhittai Abad Chowk, Ghotki',
      pickupCoords: { lat: 27.8485, lng: 69.2735 },
      pickupTimeExpected: '07:15 AM',
      status: 'Waiting for Pickup',
      pickupOrder: 1,
    });

    const std2 = await Student.create({
      name: 'Fatima Mahar',
      studentId: 'STU-JAP-002',
      class: 'Grade 5',
      section: 'B',
      photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200',
      parentId: parent1._id,
      parentName: parent1.name,
      parentPhone: parent1.phone,
      vanId: van1._id,
      vanPlate: van1.registrationNumber,
      routeId: ghotkiAdilpurRoute._id,
      pickupAddress: 'Stop 1: Bhittai Abad Chowk, Ghotki',
      pickupCoords: { lat: 27.8485, lng: 69.2735 },
      pickupTimeExpected: '07:15 AM',
      status: 'Waiting for Pickup',
      pickupOrder: 2,
    });

    // Stop 2 Students
    const std3 = await Student.create({
      name: 'Bilal Ahmed Jamro',
      studentId: 'STU-JAP-003',
      class: 'Grade 9',
      section: 'A',
      photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
      parentId: parent2._id,
      parentName: parent2.name,
      parentPhone: parent2.phone,
      vanId: van1._id,
      vanPlate: van1.registrationNumber,
      routeId: ghotkiAdilpurRoute._id,
      pickupAddress: 'Stop 2: Station Road / Main Ghotki Bypass',
      pickupCoords: { lat: 27.8590, lng: 69.2820 },
      pickupTimeExpected: '07:22 AM',
      status: 'Picked Up',
      pickupOrder: 3,
    });

    const std4 = await Student.create({
      name: 'Zoya Chachar',
      studentId: 'STU-JAP-004',
      class: 'Grade 4',
      section: 'A',
      photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=200',
      parentId: parent2._id,
      parentName: parent2.name,
      parentPhone: parent2.phone,
      vanId: van1._id,
      vanPlate: van1.registrationNumber,
      routeId: ghotkiAdilpurRoute._id,
      pickupAddress: 'Stop 2: Station Road / Main Ghotki Bypass',
      pickupCoords: { lat: 27.8590, lng: 69.2820 },
      pickupTimeExpected: '07:22 AM',
      status: 'Picked Up',
      pickupOrder: 4,
    });

    // Stop 3 Student
    const std5 = await Student.create({
      name: 'Hamza Kalwar',
      studentId: 'STU-JAP-005',
      class: 'Grade 7',
      section: 'C',
      photo: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&q=80&w=200',
      parentId: parent2._id,
      parentName: parent2.name,
      parentPhone: parent2.phone,
      vanId: van1._id,
      vanPlate: van1.registrationNumber,
      routeId: ghotkiAdilpurRoute._id,
      pickupAddress: 'Stop 3: Pir Qadir Shah Link Road',
      pickupCoords: { lat: 27.8740, lng: 69.2925 },
      pickupTimeExpected: '07:30 AM',
      status: 'Waiting for Pickup',
      pickupOrder: 5,
    });

    // Stop 4 Students
    const std6 = await Student.create({
      name: 'Zainab Bibi',
      studentId: 'STU-JAP-006',
      class: 'Grade 6',
      section: 'B',
      photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200',
      parentId: parent1._id,
      parentName: parent1.name,
      parentPhone: parent1.phone,
      vanId: van1._id,
      vanPlate: van1.registrationNumber,
      routeId: ghotkiAdilpurRoute._id,
      pickupAddress: 'Stop 4: Mahar & Jamra Village Stop',
      pickupCoords: { lat: 27.8950, lng: 69.3030 },
      pickupTimeExpected: '07:38 AM',
      status: 'Waiting for Pickup',
      pickupOrder: 6,
    });

    // Stop 5 Student
    const std7 = await Student.create({
      name: 'Daniyal Abbasi',
      studentId: 'STU-JAP-007',
      class: 'Grade 10',
      section: 'A',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      parentId: parent3._id,
      parentName: parent3.name,
      parentPhone: parent3.phone,
      vanId: van1._id,
      vanPlate: van1.registrationNumber,
      routeId: ghotkiAdilpurRoute._id,
      pickupAddress: 'Stop 5: Qadirpur Link Chowk',
      pickupCoords: { lat: 27.9150, lng: 69.3110 },
      pickupTimeExpected: '07:45 AM',
      status: 'Waiting for Pickup',
      pickupOrder: 7,
    });

    // Stop 6 (Adilpur Last Stop) Students
    const std8 = await Student.create({
      name: 'Sara Soomro',
      studentId: 'STU-JAP-008',
      class: 'Grade 8',
      section: 'B',
      photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
      parentId: parent3._id,
      parentName: parent3.name,
      parentPhone: parent3.phone,
      vanId: van1._id,
      vanPlate: van1.registrationNumber,
      routeId: ghotkiAdilpurRoute._id,
      pickupAddress: 'Stop 6: Adilpur Main Bazaar & Bus Stop',
      pickupCoords: { lat: 27.9383133, lng: 69.3190425 },
      pickupTimeExpected: '07:55 AM',
      status: 'Waiting for Pickup',
      pickupOrder: 8,
    });

    const std9 = await Student.create({
      name: 'Umair Soomro',
      studentId: 'STU-JAP-009',
      class: 'Grade 3',
      section: 'A',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      parentId: parent3._id,
      parentName: parent3.name,
      parentPhone: parent3.phone,
      vanId: van1._id,
      vanPlate: van1.registrationNumber,
      routeId: ghotkiAdilpurRoute._id,
      pickupAddress: 'Stop 6: Adilpur Main Bazaar & Bus Stop',
      pickupCoords: { lat: 27.9383133, lng: 69.3190425 },
      pickupTimeExpected: '07:55 AM',
      status: 'Waiting for Pickup',
      pickupOrder: 9,
    });

    // Link students to their respective parents
    parent1.linkedStudents = [std1._id, std2._id, std6._id];
    await parent1.save();

    parent2.linkedStudents = [std3._id, std4._id, std5._id];
    await parent2.save();

    parent3.linkedStudents = [std7._id, std8._id, std9._id];
    await parent3.save();

    // 6. Create Active Trip on Ghotki-Adilpur Route
    const activeTrip = await Trip.create({
      vanId: van1._id,
      driverId: driver1._id,
      routeId: ghotkiAdilpurRoute._id,
      status: 'In Progress',
      startTime: new Date(Date.now() - 20 * 60 * 1000), // Started 20 mins ago
      currentLocation: {
        lat: 27.8740, // Currently near Stop 3: Pir Qadir Shah
        lng: 69.2925,
        speed: 42,
        heading: 40,
        accuracy: 5,
        timestamp: new Date(),
      },
    });

    // 7. Attendance Records for picked students
    await Attendance.create([
      {
        studentId: std3._id,
        tripId: activeTrip._id,
        vanId: van1._id,
        date: new Date(),
        pickupTime: '07:23 AM',
        status: 'Picked Up',
        recordedBy: driver1._id,
      },
      {
        studentId: std4._id,
        tripId: activeTrip._id,
        vanId: van1._id,
        date: new Date(),
        pickupTime: '07:24 AM',
        status: 'Picked Up',
        recordedBy: driver1._id,
      },
    ]);

    // 8. Notifications
    await Notification.create([
      {
        recipientRole: 'all',
        title: 'Morning Route Commenced: Ghotki to Adilpur',
        message: 'Van GS-2024-GHOTKI departed Jeejal Aman School towards Adilpur stops.',
        type: 'info',
        relatedTripId: activeTrip._id,
      },
      {
        recipientRole: 'parent',
        title: 'Students Boarded at Station Road',
        message: 'Bilal Ahmed Jamro and Zoya Chachar safely checked onto the van.',
        type: 'success',
        relatedTripId: activeTrip._id,
      },
      {
        recipientRole: 'admin',
        title: 'Jeejal Aman Fleet Normal',
        message: 'Morning transport operations running smoothly across Ghotki & Adilpur stops.',
        type: 'info',
      },
    ]);

    console.log('=======================================================');
    console.log(' [SEED SUCCESS]: Database populated with Jeejal Aman School Ghotki -> Adilpur dataset!');
    console.log(' School: Jeejal Aman Public Higher Secondary School, Bhittai Abad Ghotki (27.84176, 69.268575)');
    console.log(' Last Stop: Adilpur Main Bazaar & Bus Stop (27.93831, 69.31904)');
    console.log(' Total Stops: 6 Waypoint Stops with 1-2 students at each stop!');
    console.log(' Enrolled Students: 9 students along the Ghotki-Adilpur corridor');
    console.log(' Active Van: GS-2024-GHOTKI (Toyota HiAce) driven by Ustad Abdul Rasheed');
    console.log('=======================================================');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
};

seedDatabase();
