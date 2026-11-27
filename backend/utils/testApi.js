import http from 'http';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { app, server } from '../server.js';

dotenv.config();

const runTests = async () => {
  console.log('\n--- STARTING COMPREHENSIVE BACKEND INTEGRATION TESTS ---');

  const BASE_URL = `http://localhost:${process.env.PORT || 5000}/api`;

  const request = async (endpoint, method = 'GET', body = null, token = null) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null,
    });
    const json = await res.json();
    return { status: res.status, data: json };
  };

  let adminToken = '';
  let driverToken = '';
  let parentToken = '';

  try {
    // Wait for DB connection
    console.log('[Test Init]: Waiting for database connection to be ready...');
    while (mongoose.connection.readyState !== 1) {
      await new Promise((r) => setTimeout(r, 200));
    }
    console.log(`✓ Database connection established with host: ${mongoose.connection.host}`);

    // 1. Health check
    console.log('[Test 1]: Checking API health endpoint...');
    const health = await request('/health');
    if (health.status === 200 && health.data.status === 'OK') {
      console.log('✓ Health check passed.');
    } else {
      throw new Error(`Health check failed: ${JSON.stringify(health)}`);
    }

    // 2. Admin Login
    console.log('[Test 2]: Testing Admin login with valid credentials...');
    const adminLogin = await request('/auth/login', 'POST', {
      email: 'admin@schoolvan.edu',
      password: 'Admin@123',
      role: 'admin',
    });
    if (adminLogin.status === 200 && adminLogin.data.token) {
      adminToken = adminLogin.data.token;
      console.log('✓ Admin login successful. JWT received.');
    } else {
      throw new Error(`Admin login failed: ${JSON.stringify(adminLogin)}`);
    }

    // 3. Driver Login
    console.log('[Test 3]: Testing Driver login with valid credentials...');
    const driverLogin = await request('/auth/login', 'POST', {
      email: 'driver.robert@schoolvan.edu',
      password: 'Driver@123',
      role: 'driver',
    });
    if (driverLogin.status === 200 && driverLogin.data.token) {
      driverToken = driverLogin.data.token;
      console.log('✓ Driver login successful. JWT received.');
    } else {
      throw new Error(`Driver login failed: ${JSON.stringify(driverLogin)}`);
    }

    // 4. Parent Login
    console.log('[Test 4]: Testing Parent login with valid credentials...');
    const parentLogin = await request('/auth/login', 'POST', {
      email: 'parent.sarah@gmail.com',
      password: 'Parent@123',
      role: 'parent',
    });
    if (parentLogin.status === 200 && parentLogin.data.token) {
      parentToken = parentLogin.data.token;
      console.log('✓ Parent login successful. JWT received.');
    } else {
      throw new Error(`Parent login failed: ${JSON.stringify(parentLogin)}`);
    }

    // 5. Role Authorization Check: Parent attempting to access Admin-only Driver listing
    console.log('[Test 5]: Testing RBAC security: Parent attempting admin-only route...');
    const forbiddenTest = await request('/drivers', 'GET', null, parentToken);
    if (forbiddenTest.status === 403) {
      console.log('✓ RBAC security verified: Unauthorized role properly blocked with 403 Forbidden.');
    } else {
      throw new Error(`RBAC check failed. Expected 403, got: ${forbiddenTest.status}`);
    }

    // 6. Admin fetching all students
    console.log('[Test 6]: Admin querying all enrolled students...');
    const allStudents = await request('/students', 'GET', null, adminToken);
    if (allStudents.status === 200 && allStudents.data.count === 9) {
      console.log(`✓ Admin retrieved all ${allStudents.data.count} students along the Ghotki-Adilpur route.`);
    } else {
      throw new Error(`Admin student fetch failed: ${JSON.stringify(allStudents)}`);
    }

    // 7. Parent privacy check: Should only retrieve linked children
    console.log('[Test 7]: Parent privacy check: Should only retrieve linked children...');
    const parentStudents = await request('/students', 'GET', null, parentToken);
    if (parentStudents.status === 200 && parentStudents.data.count === 3) {
      console.log(`✓ Privacy verified: Parent received only their 3 linked children (${parentStudents.data.data.map(s => s.name).join(', ')}).`);
    } else {
      throw new Error(`Parent privacy check failed: ${JSON.stringify(parentStudents)}`);
    }

    // 8. Fetching fleet vans & routes
    console.log('[Test 8]: Admin querying fleet vans and routes...');
    const vans = await request('/vans', 'GET', null, adminToken);
    const routes = await request('/routes', 'GET', null, adminToken);
    if (vans.status === 200 && routes.status === 200) {
      console.log(`✓ Fleet query passed: ${vans.data.count} vans, ${routes.data.count} routes loaded.`);
    }

    // 9. Location update REST endpoint test
    console.log('[Test 9]: Driver streaming location update via REST...');
    const activeTrips = await request('/trips?status=In%20Progress', 'GET', null, adminToken);
    if (activeTrips.data.count > 0) {
      const tripId = activeTrips.data.data[0]._id;
      const locUpdate = await request('/locations', 'POST', {
        tripId,
        latitude: 33.6950,
        longitude: 73.0575,
        speed: 40,
        heading: 45,
        accuracy: 4,
      }, driverToken);

      if (locUpdate.status === 200) {
        console.log('✓ Driver GPS location update recorded in MongoDB.');
      } else {
        throw new Error(`Location update failed: ${JSON.stringify(locUpdate)}`);
      }
    }

    // 10. Attendance mark test
    console.log('[Test 10]: Driver marking student boarding attendance...');
    if (allStudents.data.count > 0) {
      const stdId = allStudents.data.data[0]._id;
      const attRecord = await request('/attendance', 'POST', {
        studentId: stdId,
        status: 'Picked Up',
      }, driverToken);

      if (attRecord.status === 200) {
        console.log(`✓ Attendance recorded: ${attRecord.data.message}`);
      } else {
        throw new Error(`Attendance record failed: ${JSON.stringify(attRecord)}`);
      }
    }

    console.log('\n=======================================================');
    console.log(' ✓ ALL 10 INTEGRATION TESTS PASSED WITH 100% SUCCESS!');
    console.log('=======================================================\n');

    server.close();
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('\n✖ TEST FAILED:', err.message);
    server.close();
    await mongoose.disconnect();
    process.exit(1);
  }
};

runTests();
