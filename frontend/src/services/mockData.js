// Comprehensive realistic dataset for Jeejal Aman Public Higher Secondary School (Ghotki) to Adilpur Route
export const DEMO_USERS = {
  admin: {
    id: "usr_admin_1",
    name: "Sir Ghulam Mustafa Mahar",
    email: "admin@schoolvan.edu",
    phone: "+92 300 1234567",
    role: "admin",
    profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250",
    schoolName: "Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)",
    isActive: true
  },
  driver: {
    id: "usr_driver_1",
    name: "Ustad Abdul Rasheed Chachar",
    email: "driver.robert@schoolvan.edu",
    phone: "+92 301 9876543",
    role: "driver",
    licenseNumber: "DL-GHK-88912",
    profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
    assignedVanId: "van_1",
    assignedRouteId: "route_1",
    isActive: true,
    rating: 4.9,
    experience: "9 years"
  },
  parent: {
    id: "usr_parent_1",
    name: "Sardar Ali Nawaz Mahar",
    email: "parent.sarah@gmail.com",
    phone: "+92 303 1122334",
    role: "parent",
    profileImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250",
    linkedStudentIds: ["std_1", "std_2", "std_6"],
    address: "Near Bhittai Abad, Ghotki",
    isActive: true
  }
};

export const DEMO_VANS = [
  {
    id: "van_1",
    registrationNumber: "GS-2024-GHOTKI",
    model: "Toyota HiAce Commuter (22 Seater)",
    capacity: 22,
    driverId: "usr_driver_1",
    driverName: "Ustad Abdul Rasheed Chachar",
    routeId: "route_1",
    routeName: "Jeejal Aman School Ghotki to Adilpur Route",
    status: "active",
    fuelLevel: "85%",
    lastMaintenance: "2026-11-20",
    insuranceExpiry: "2027-08-30"
  },
  {
    id: "van_2",
    registrationNumber: "GS-2024-ADILPUR",
    model: "Toyota Coaster AC Minibus",
    capacity: 26,
    driverId: "usr_driver_2",
    driverName: "Muhammad Tariq Kalwar",
    routeId: "route_2",
    routeName: "Adilpur City & Feeder Loop",
    status: "active",
    fuelLevel: "78%",
    lastMaintenance: "2026-11-15",
    insuranceExpiry: "2027-07-20"
  }
];

export const DEMO_DRIVERS = [
  {
    id: "usr_driver_1",
    name: "Ustad Abdul Rasheed Chachar",
    email: "driver.robert@schoolvan.edu",
    phone: "+92 301 9876543",
    licenseNumber: "DL-GHK-88912",
    assignedVan: "GS-2024-GHOTKI",
    status: "Active",
    rating: 4.9,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "usr_driver_2",
    name: "Muhammad Tariq Kalwar",
    email: "tariq.m@schoolvan.edu",
    phone: "+92 302 4567890",
    licenseNumber: "DL-GHK-77210",
    assignedVan: "GS-2024-ADILPUR",
    status: "Active",
    rating: 4.8,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200"
  }
];

export const DEMO_PARENTS = [
  {
    id: "usr_parent_1",
    name: "Sardar Ali Nawaz Mahar",
    email: "parent.sarah@gmail.com",
    phone: "+92 303 1122334",
    address: "Near Bhittai Abad, Ghotki",
    childrenCount: 3,
    children: ["Ali Raza Mahar (Grade 8-A)", "Fatima Mahar (Grade 5-B)", "Zainab Bibi (Grade 6-B)"],
    status: "Active"
  },
  {
    id: "usr_parent_2",
    name: "Dr. Shahmeer Ahmed Jamro",
    email: "elena.rostova@gmail.com",
    phone: "+92 304 2233445",
    address: "Pir Qadir Shah Stop, Main Road Ghotki",
    childrenCount: 3,
    children: ["Bilal Ahmed Jamro (Grade 9-A)", "Zoya Chachar (Grade 4-A)", "Hamza Kalwar (Grade 7-C)"],
    status: "Active"
  },
  {
    id: "usr_parent_3",
    name: "Wadero Bashir Ahmed Soomro",
    email: "m.chang@outlook.com",
    phone: "+92 305 3344556",
    address: "Main Bazaar Chowk, Adilpur",
    childrenCount: 3,
    children: ["Daniyal Abbasi (Grade 10-A)", "Sara Soomro (Grade 8-B)", "Umair Soomro (Grade 3-A)"],
    status: "Active"
  }
];

export const DEMO_ROUTES = [
  {
    id: "route_1",
    routeName: "Jeejal Aman School Ghotki to Adilpur Route",
    vanId: "van_1",
    driverId: "usr_driver_1",
    schoolLocation: {
      name: "Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)",
      lat: 27.84176,
      lng: 69.268575
    },
    pickupPoints: [
      {
        name: "Stop 1: Bhittai Abad Chowk (Ghotki)",
        lat: 27.8485,
        lng: 69.2735,
        students: ["Ali Raza Mahar", "Fatima Mahar"],
        time: "07:15 AM",
        completed: true
      },
      {
        name: "Stop 2: Station Road / Main Ghotki Bypass",
        lat: 27.8590,
        lng: 69.2820,
        students: ["Bilal Ahmed Jamro", "Zoya Chachar"],
        time: "07:22 AM",
        completed: true
      },
      {
        name: "Stop 3: Pir Qadir Shah Link Road",
        lat: 27.8740,
        lng: 69.2925,
        students: ["Hamza Kalwar"],
        time: "07:30 AM",
        completed: false
      },
      {
        name: "Stop 4: Mahar & Jamra Village Stop",
        lat: 27.8950,
        lng: 69.3030,
        students: ["Zainab Bibi", "Ayan Ali Mahar"],
        time: "07:38 AM",
        completed: false
      },
      {
        name: "Stop 5: Qadirpur Link Chowk",
        lat: 27.9150,
        lng: 69.3110,
        students: ["Daniyal Abbasi"],
        time: "07:45 AM",
        completed: false
      },
      {
        name: "Stop 6: Adilpur Main Bazaar & Bus Stop (Last Stop)",
        lat: 27.9383133,
        lng: 69.3190425,
        students: ["Sara Soomro", "Umair Soomro"],
        time: "07:55 AM",
        completed: false
      }
    ],
    pathCoordinates: [
      [27.84176, 69.268575], // Jeejal Aman School Gate
      [27.8485, 69.2735],   // Stop 1
      [27.8540, 69.2780],
      [27.8590, 69.2820],   // Stop 2
      [27.8660, 69.2870],
      [27.8740, 69.2925],   // Stop 3
      [27.8840, 69.2975],
      [27.8950, 69.3030],   // Stop 4
      [27.9050, 69.3070],
      [27.9150, 69.3110],   // Stop 5
      [27.9260, 69.3150],
      [27.9383133, 69.3190425] // Stop 6: Adilpur Last Stop
    ],
    totalDistance: "14.2 km",
    estimatedDuration: "35 mins"
  }
];

export const DEMO_STUDENTS = [
  // Stop 1: Bhittai Abad Chowk (Ghotki)
  {
    id: "std_1",
    studentId: "STU-JAP-001",
    name: "Ali Raza Mahar",
    class: "Grade 8",
    section: "A",
    photo: "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&q=80&w=200",
    parentId: "usr_parent_1",
    parentName: "Sardar Ali Nawaz Mahar",
    parentPhone: "+92 303 1122334",
    vanId: "van_1",
    vanPlate: "GS-2024-GHOTKI",
    routeId: "route_1",
    pickupAddress: "Stop 1: Bhittai Abad Chowk, Ghotki",
    pickupCoords: { lat: 27.8485, lng: 69.2735 },
    pickupTimeExpected: "07:15 AM",
    dropoffAddress: "Stop 1: Bhittai Abad Chowk, Ghotki",
    status: "Waiting for Pickup",
    pickupOrder: 1
  },
  {
    id: "std_2",
    studentId: "STU-JAP-002",
    name: "Fatima Mahar",
    class: "Grade 5",
    section: "B",
    photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
    parentId: "usr_parent_1",
    parentName: "Sardar Ali Nawaz Mahar",
    parentPhone: "+92 303 1122334",
    vanId: "van_1",
    vanPlate: "GS-2024-GHOTKI",
    routeId: "route_1",
    pickupAddress: "Stop 1: Bhittai Abad Chowk, Ghotki",
    pickupCoords: { lat: 27.8485, lng: 69.2735 },
    pickupTimeExpected: "07:15 AM",
    dropoffAddress: "Stop 1: Bhittai Abad Chowk, Ghotki",
    status: "Waiting for Pickup",
    pickupOrder: 2
  },

  // Stop 2: Station Road / Main Ghotki Bypass
  {
    id: "std_3",
    studentId: "STU-JAP-003",
    name: "Bilal Ahmed Jamro",
    class: "Grade 9",
    section: "A",
    photo: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
    parentId: "usr_parent_2",
    parentName: "Dr. Shahmeer Ahmed Jamro",
    parentPhone: "+92 304 2233445",
    vanId: "van_1",
    vanPlate: "GS-2024-GHOTKI",
    routeId: "route_1",
    pickupAddress: "Stop 2: Station Road / Main Ghotki Bypass",
    pickupCoords: { lat: 27.8590, lng: 69.2820 },
    pickupTimeExpected: "07:22 AM",
    dropoffAddress: "Stop 2: Station Road / Main Ghotki Bypass",
    status: "Picked Up",
    pickupOrder: 3
  },
  {
    id: "std_4",
    studentId: "STU-JAP-004",
    name: "Zoya Chachar",
    class: "Grade 4",
    section: "A",
    photo: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=200",
    parentId: "usr_parent_2",
    parentName: "Dr. Shahmeer Ahmed Jamro",
    parentPhone: "+92 304 2233445",
    vanId: "van_1",
    vanPlate: "GS-2024-GHOTKI",
    routeId: "route_1",
    pickupAddress: "Stop 2: Station Road / Main Ghotki Bypass",
    pickupCoords: { lat: 27.8590, lng: 69.2820 },
    pickupTimeExpected: "07:22 AM",
    dropoffAddress: "Stop 2: Station Road / Main Ghotki Bypass",
    status: "Picked Up",
    pickupOrder: 4
  },

  // Stop 3: Pir Qadir Shah Link Road
  {
    id: "std_5",
    studentId: "STU-JAP-005",
    name: "Hamza Kalwar",
    class: "Grade 7",
    section: "C",
    photo: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&q=80&w=200",
    parentId: "usr_parent_2",
    parentName: "Dr. Shahmeer Ahmed Jamro",
    parentPhone: "+92 304 2233445",
    vanId: "van_1",
    vanPlate: "GS-2024-GHOTKI",
    routeId: "route_1",
    pickupAddress: "Stop 3: Pir Qadir Shah Link Road",
    pickupCoords: { lat: 27.8740, lng: 69.2925 },
    pickupTimeExpected: "07:30 AM",
    dropoffAddress: "Stop 3: Pir Qadir Shah Link Road",
    status: "Waiting for Pickup",
    pickupOrder: 5
  },

  // Stop 4: Mahar & Jamra Village Stop
  {
    id: "std_6",
    studentId: "STU-JAP-006",
    name: "Zainab Bibi",
    class: "Grade 6",
    section: "B",
    photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
    parentId: "usr_parent_1",
    parentName: "Sardar Ali Nawaz Mahar",
    parentPhone: "+92 303 1122334",
    vanId: "van_1",
    vanPlate: "GS-2024-GHOTKI",
    routeId: "route_1",
    pickupAddress: "Stop 4: Mahar & Jamra Village Stop",
    pickupCoords: { lat: 27.8950, lng: 69.3030 },
    pickupTimeExpected: "07:38 AM",
    dropoffAddress: "Stop 4: Mahar & Jamra Village Stop",
    status: "Waiting for Pickup",
    pickupOrder: 6
  },

  // Stop 5: Qadirpur Link Chowk
  {
    id: "std_7",
    studentId: "STU-JAP-007",
    name: "Daniyal Abbasi",
    class: "Grade 10",
    section: "A",
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    parentId: "usr_parent_3",
    parentName: "Wadero Bashir Ahmed Soomro",
    parentPhone: "+92 305 3344556",
    vanId: "van_1",
    vanPlate: "GS-2024-GHOTKI",
    routeId: "route_1",
    pickupAddress: "Stop 5: Qadirpur Link Chowk",
    pickupCoords: { lat: 27.9150, lng: 69.3110 },
    pickupTimeExpected: "07:45 AM",
    dropoffAddress: "Stop 5: Qadirpur Link Chowk",
    status: "Waiting for Pickup",
    pickupOrder: 7
  },

  // Stop 6: Adilpur Main Bazaar & Bus Stop (Last Stop)
  {
    id: "std_8",
    studentId: "STU-JAP-008",
    name: "Sara Soomro",
    class: "Grade 8",
    section: "B",
    photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
    parentId: "usr_parent_3",
    parentName: "Wadero Bashir Ahmed Soomro",
    parentPhone: "+92 305 3344556",
    vanId: "van_1",
    vanPlate: "GS-2024-GHOTKI",
    routeId: "route_1",
    pickupAddress: "Stop 6: Adilpur Main Bazaar & Bus Stop",
    pickupCoords: { lat: 27.9383133, lng: 69.3190425 },
    pickupTimeExpected: "07:55 AM",
    dropoffAddress: "Stop 6: Adilpur Main Bazaar & Bus Stop",
    status: "Waiting for Pickup",
    pickupOrder: 8
  },
  {
    id: "std_9",
    studentId: "STU-JAP-009",
    name: "Umair Soomro",
    class: "Grade 3",
    section: "A",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    parentId: "usr_parent_3",
    parentName: "Wadero Bashir Ahmed Soomro",
    parentPhone: "+92 305 3344556",
    vanId: "van_1",
    vanPlate: "GS-2024-GHOTKI",
    routeId: "route_1",
    pickupAddress: "Stop 6: Adilpur Main Bazaar & Bus Stop",
    pickupCoords: { lat: 27.9383133, lng: 69.3190425 },
    pickupTimeExpected: "07:55 AM",
    dropoffAddress: "Stop 6: Adilpur Main Bazaar & Bus Stop",
    status: "Waiting for Pickup",
    pickupOrder: 9
  }
];

export const DEMO_ACTIVE_TRIP = {
  id: "trip_101",
  vanId: "van_1",
  driverId: "usr_driver_1",
  routeId: "route_1",
  status: "In Progress",
  startTime: "07:10 AM",
  endTime: null,
  currentLocation: {
    lat: 27.8740, // Currently near Stop 3: Pir Qadir Shah Link Road
    lng: 69.2925,
    speed: 42,
    heading: 40,
    accuracy: 5,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  },
  totalPickupsCompleted: 2,
  totalPickupsPending: 7,
  emergencyAlert: false
};

export const DEMO_NOTIFICATIONS = [
  {
    id: "notif_1",
    recipientRole: "all",
    title: "Trip Started: Ghotki to Adilpur Morning Run",
    message: "Van GS-2024-GHOTKI departed Jeejal Aman School campus for student pickups along the Adilpur route.",
    timestamp: "15 minutes ago",
    type: "info",
    isRead: false
  },
  {
    id: "notif_2",
    recipientRole: "parent",
    title: "Students Picked Up at Station Road",
    message: "Bilal Ahmed Jamro and Zoya Chachar safely checked onto the school van.",
    timestamp: "8 minutes ago",
    type: "success",
    isRead: true
  },
  {
    id: "notif_3",
    recipientRole: "admin",
    title: "Approaching Stop 3 (Pir Qadir Shah)",
    message: "Van GS-2024-GHOTKI is within 400m of Pir Qadir Shah stop.",
    timestamp: "Just now",
    type: "info",
    isRead: false
  }
];
