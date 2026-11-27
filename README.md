# SCHOOL VAN TRACKER SYSTEM
### Full-Stack MERN Web Application (Final Year Project - FYP)
**Target Route:** Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki) &rarr; Adilpur, Sindh, Pakistan

🌐 **Live Vercel Web App:** [https://frontend-ten-henna-83.vercel.app](https://frontend-ten-henna-83.vercel.app)  
📦 **GitHub Repository:** [https://github.com/Hakeemansari001/school-van-tracker](https://github.com/Hakeemansari001/school-van-tracker)

---

## 📌 Project Overview
The **School Van Tracker System** is an enterprise-grade, responsive full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed to help schools manage their vans, drivers, routes, and student safety while allowing parents to track their children's school van in real time using OpenStreetMap and WebSockets.

This application is built for **Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)** featuring the complete real-world transit route from Ghotki to **Adilpur**, stopping at 6 major transit waypoints with students assigned at every stop.

---

## 🗺️ Real Route & Stops (Ghotki to Adilpur)
**Route Link:** [Google Maps Route](https://www.google.com/maps/dir/Jeejal+Aman+Public+Higher+Secondary+School,+Bhittai+Abad+Ghotki,+65110,+Pakistan/Adilpur,+Pakistan/@27.8902619,69.1289723,43257m/data=!3m2!1e3!4b1!4m14!4m13!1m5!1m1!1s0x39368ba62293f3e5:0x82a5a0c80a5fcbf5!2m2!1d69.268575!2d27.84176!1m5!1m1!1s0x3936f31a15ac17c3:0x386ea96b86c85318!2m2!1d69.3190425!2d27.9383133!3e1!5m1!1e4)

- **School Base / Departure Point:**
  - **Name:** Jeejal Aman Public Higher Secondary School, Bhittai Abad Ghotki
  - **GPS Coordinates:** `27.84176° N, 69.268575° E`
- **Assigned Van:** `GS-2024-GHOTKI` (Toyota HiAce Commuter)
- **Assigned Driver:** Ustad Abdul Rasheed Chachar (`+92 301 9876543`)

### 🛑 Waypoint Stops & Enrolled Students:
| # | Stop Name | GPS Coordinates | Scheduled Time | Enrolled Students |
|---|---|---|---|---|
| **1** | **Bhittai Abad Chowk (Ghotki)** | `27.8485, 69.2735` | 07:15 AM | Ali Raza Mahar (Grade 8), Fatima Mahar (Grade 5) |
| **2** | **Station Road / Ghotki Main Bypass** | `27.8590, 69.2820` | 07:22 AM | Bilal Ahmed Jamro (Grade 9), Zoya Chachar (Grade 4) |
| **3** | **Pir Qadir Shah Link Road** | `27.8740, 69.2925` | 07:30 AM | Hamza Kalwar (Grade 7) |
| **4** | **Mahar & Jamra Village Stop** | `27.8950, 69.3030` | 07:38 AM | Zainab Bibi (Grade 6), Ayan Ali Mahar (Grade 2) |
| **5** | **Qadirpur Link Chowk** | `27.9150, 69.3110` | 07:45 AM | Daniyal Abbasi (Grade 10) |
| **6** | **Adilpur Main Bazaar & Bus Stop (Last Stop)** | `27.9383133, 69.3190425` | 07:55 AM | Sara Soomro (Grade 8), Umair Soomro (Grade 3) |

---

## ⚡ Technology Stack
- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, React Leaflet, OpenStreetMap, Recharts, Lucide Icons, Sonner.
- **Backend:** Node.js, Express.js (MVC Pattern), Socket.IO (Real-Time GPS Telemetry), Mongoose ODM, JWT Authentication, bcryptjs.
- **Database:** MongoDB Atlas Cloud Database (`cluster0.vu3a1yr.mongodb.net`) & Local MongoDB compatible.
- **Cloud Database Status:** 🟢 Active & Seeded with Jeejal Aman School Ghotki &rarr; Adilpur route.
- **Telemetry:** W3C HTML5 Geolocation API (`navigator.geolocation.watchPosition`) + Built-in Realistic Route Simulator for lab evaluation.

---

## 🚀 How to Run the Project in VS Code (Step-by-Step)

### Step 1: Open the Project in VS Code
1. Launch **Visual Studio Code**.
2. Go to **File** &rarr; **Open Folder...**
3. Select the folder: `d:\Ven track app`

---

### Step 2: Open Two Terminals in VS Code
Open the integrated terminal in VS Code (`Ctrl + ~` or `Terminal -> New Terminal`). Split it into two terminals (or open two separate terminal tabs):
- **Terminal 1:** For the Backend Server
- **Terminal 2:** For the Frontend React App

---

### Step 3: Run the Backend (Terminal 1)

```bash
# 1. Navigate to the backend folder
cd backend

# 2. Seed the database with the Jeejal Aman School Ghotki -> Adilpur route & students
npm run seed

# 3. Start the backend server in development mode
npm run dev
```

> **Backend will start on:** `http://localhost:5000`  
> - **REST API Root:** `http://localhost:5000/api`  
> - **Socket.IO:** `ws://localhost:5000` (Ready for live GPS telemetry)

---

### Step 4: Run the Frontend (Terminal 2)

```bash
# 1. Navigate to the frontend folder
cd frontend

# 2. Start the Vite React development server
npm run dev
```

> **Frontend will start on:** `http://localhost:5173` (Ctrl + Click the link to open in your browser)

---

## 🔑 Demo Login Credentials

The application includes one-click role selector buttons on the `/login` page for fast examination and demonstration:

| Role | Email | Password | Assigned Vehicle / Children |
|---|---|---|---|
| **School Admin** | `admin@schoolvan.edu` | `Admin@123` | Full control over Jeejal Aman fleet, routes, attendance & alerts |
| **Van Driver** | `driver.robert@schoolvan.edu` | `Driver@123` | Assigned to Van `GS-2024-GHOTKI` (Ghotki &rarr; Adilpur Route) |
| **Parent** | `parent.sarah@gmail.com` | `Parent@123` | Linked to Ali Raza Mahar, Fatima Mahar & Zainab Bibi |

---

## 📱 Three Dedicated Dashboards

### 1. Admin Control Desk (`/admin`)
- Live fleet radar with interactive Leaflet map.
- Student, Driver, Parent, Van, and Route CRUD management.
- Daily attendance sheets with one-click CSV export.
- System announcements and Emergency SOS alert dispatch.

### 2. Driver Mobile Cockpit (`/driver`)
- One-touch **Start Trip**, **Pause Trip**, and **End Trip** controls.
- Real-time GPS broadcasting via `navigator.geolocation.watchPosition()`.
- One-click student attendance marking (**Picked Up**, **Dropped Off**, **Absent**).
- **Emergency SOS Dispatch** transmitting live GPS coordinates to the school desk.

### 3. Parent Family Portal (`/parent`)
- Multi-child switcher to view individual children.
- Live OpenStreetMap tracking showing the van's location, child's pickup stop, and school destination.
- Real-time milestone tracker (**Waiting for Pickup** &rarr; **Van Approaching** &rarr; **Picked Up** &rarr; **On The Way** &rarr; **Arrived at School** &rarr; **Dropped Off**).
- Driver direct call card (`Ustad Abdul Rasheed: +92 301 9876543`).

---

## 🧪 Testing the API
To run the automated integration test suite that tests all 10 API endpoints, authentication, and role security:

```bash
cd backend
node utils/testApi.js
```

---

## 👨‍🎓 Viva / FYP Evaluation Highlights
1. **Zero Paid APIs:** Uses completely free OpenStreetMap tiles with Leaflet and HTML5 browser geolocation.
2. **Real-Time WebSockets:** Uses Socket.IO room isolation (`trip_<tripId>` and `admin_fleet_room`) preventing unnecessary broadcast overhead.
3. **Privacy by Design:** Parents can strictly only query and view their own children; foreign parent queries return 403 Forbidden.
4. **Offline / Lab Demo Mode:** Built-in GPS simulator toggle allows examiners to evaluate live movement along the Ghotki-Adilpur road on any desktop PC without a moving vehicle.
